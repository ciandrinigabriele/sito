import crypto from 'node:crypto'
import {
  assertAllowedOrigin,
  createCheckoutForm,
  getStripeEnvironment,
  getStripeSecretKey,
  parseJsonBody,
  stripeRequest,
  validateCheckoutInput,
} from '../server-lib/stripe-core.js'
import { createOrder, findOpenCourseOrder, findOrderByIdempotencyKey, getCourseCustomer, updateOrderById } from '../server-lib/stripe-store.js'
import { availableCourseOffer } from '../src/course-offers.js'

const clientErrors = new Set([
  'BODY_TOO_LARGE',
  'INVALID_JSON',
  'INVALID_IDEMPOTENCY_KEY',
  'INVALID_EMAIL',
  'OFFER_NOT_FOUND',
  'ORIGIN_NOT_ALLOWED',
])

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' })
  }

  try {
    assertAllowedOrigin(request)
    getStripeSecretKey()
    const { idempotencyKey, customerEmail: suppliedEmail, offer } = validateCheckoutInput(parseJsonBody(request))
    const livemode = getStripeEnvironment() === 'live'
    const course = Boolean(offer.cents)
    if (course && process.env.STRIPE_COURSE_CHECKOUT_ENABLED !== 'true') throw new Error('COURSE_CHECKOUT_UNAVAILABLE')
    const customer = course ? await getCourseCustomer(request.headers.authorization) : null
    if (customer && customer.access.livemode !== livemode) throw new Error('COURSE_CHECKOUT_UNAVAILABLE')
    if (customer && availableCourseOffer(offer.code, customer.access) !== offer.code) throw new Error('COURSE_OFFER_UNAVAILABLE')
    const customerEmail = customer?.email || suppliedEmail

    let existing = customer ? await findOpenCourseOrder(customer.id, livemode) : await findOrderByIdempotencyKey(idempotencyKey)
    if (customer && existing?.stripe_checkout_session_id) {
      const current = await stripeRequest(`checkout/sessions/${existing.stripe_checkout_session_id}`)
      if (current.status === 'open' && existing.offer_code !== offer.code) {
        await stripeRequest(`checkout/sessions/${current.id}/expire`, { method: 'POST' })
        current.status = 'expired'
      }
      if (current.status === 'expired') {
        await updateOrderById(existing.id, { status: 'canceled' }, { statuses: ['pending', 'checkout_open'] })
        existing = null
      } else if (current.status !== 'open') {
        throw new Error('COURSE_PAYMENT_PENDING')
      }
    }

    const orderMatches = (order) => order && order.livemode === livemode
      && order.offer_code === offer.code
      && (order.user_id || null) === (customer?.id || null)
      && (customer || String(order.customer_email || '') === customerEmail)

    if (existing && !orderMatches(existing)) throw new Error('ORDER_CONFLICT')
    if (existing?.stripe_checkout_url) {
      return response.status(200).json({ ok: true, orderId: existing.id, url: existing.stripe_checkout_url })
    }

    const order = existing || await createOrder({
      id: crypto.randomUUID(),
      idempotencyKey,
      offerCode: offer.code,
      customerEmail,
      livemode,
      userId: customer?.id,
    })
    if (!orderMatches(order)) throw new Error('ORDER_CONFLICT')
    if (order.stripe_checkout_url) {
      if (course && !['pending', 'checkout_open'].includes(order.status)) throw new Error('COURSE_PAYMENT_PENDING')
      return response.status(200).json({ ok: true, orderId: order.id, url: order.stripe_checkout_url })
    }
    if (course && order.status !== 'pending') throw new Error('ORDER_CONFLICT')

    const session = await stripeRequest('checkout/sessions', {
      method: 'POST',
      form: createCheckoutForm({ orderId: order.id, offer, customerEmail: order.customer_email || customerEmail }),
      idempotencyKey: `checkout:${order.idempotency_key || idempotencyKey}`,
    }, { statuses: ['pending', 'checkout_open'] })
    if (!session?.id || !session?.url || Boolean(session.livemode) !== livemode) throw new Error('INVALID_STRIPE_RESPONSE')

    await updateOrderById(order.id, {
      stripe_checkout_session_id: session.id,
      stripe_checkout_url: session.url,
      status: 'checkout_open',
    })
    return response.status(201).json({ ok: true, orderId: order.id, url: session.url })
  } catch (error) {
    const courseErrors = {
      COURSE_LOGIN_REQUIRED: [401, 'Accedi con il tuo indirizzo e-mail prima di acquistare.'],
      COURSE_OFFER_UNAVAILABLE: [403, 'Questa offerta non è disponibile per il tuo account. Ricarica la pagina per vedere il prezzo corretto.'],
      COURSE_CHECKOUT_UNAVAILABLE: [503, 'Il pagamento non è disponibile in questo ambiente.'],
      COURSE_ACCOUNT_UNAVAILABLE: [503, 'La verifica del tuo account non è riuscita. Riprova tra poco.'],
      COURSE_PAYMENT_PENDING: [409, 'Hai un pagamento in verifica. Attendi la conferma prima di riprovare.'],
    }
    if (courseErrors[error.message]) {
      const [status, message] = courseErrors[error.message]
      return response.status(status).json({ ok: false, error: message })
    }
    const isClientError = clientErrors.has(error.message) || error instanceof SyntaxError
    const isConfigurationError = /^(?:STRIPE_(?:ENVIRONMENT_REQUIRED|KEY_ENVIRONMENT_MISMATCH|SITE_URL_INVALID|CATALOG_INVALID|CATALOG_EMPTY)|PAYMENT_STORE_NOT_CONFIGURED)$/.test(error.message)
    const status = isClientError ? 400 : error.message === 'ORDER_CONFLICT' ? 409 : isConfigurationError ? 503 : 500
    console.error('Stripe checkout failed:', error.message, error.requestId || '')
    return response.status(status).json({
      ok: false,
      error: status === 400 ? 'INVALID_REQUEST' : status === 409 ? 'IDEMPOTENCY_CONFLICT' : status === 503 ? 'SERVICE_NOT_CONFIGURED' : 'CHECKOUT_FAILED',
    })
  }
}
