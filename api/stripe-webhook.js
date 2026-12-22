import {
  assertLivemode,
  clean,
  readRawBody,
  verifyStripeSignature,
} from '../server-lib/stripe-core.js'
import {
  claimWebhookEvent,
  completeWebhookEvent,
  failWebhookEvent,
  findOrderById,
  updateOrderById,
  updateOrderByPaymentIntent,
  updateOrderBySession,
} from '../server-lib/stripe-store.js'
import { courseOffer } from '../src/course-offers.js'

export const config = { api: { bodyParser: false } }

const integerOrNull = (value) => Number.isSafeInteger(value) ? value : null

const sessionChanges = (session, status) => ({
  status,
  stripe_checkout_session_id: clean(session.id, 200),
  stripe_payment_intent_id: clean(session.payment_intent, 200) || null,
  stripe_customer_id: clean(session.customer, 200) || null,
  stripe_invoice_id: clean(session.invoice, 200) || null,
  currency: clean(session.currency, 10) || null,
  amount_total: integerOrNull(session.amount_total),
  paid_at: status === 'paid' ? new Date().toISOString() : null,
})

const updateSessionOrder = async (session, status, statuses) => {
  const orderId = clean(session.metadata?.order_id || session.client_reference_id, 80)
  const changes = sessionChanges(session, status)
  const offer = courseOffer(session.metadata?.offer_code)
  if (offer) {
    if (!orderId) throw new Error('COURSE_ORDER_MISSING')
    const order = await findOrderById(orderId)
    if (!order?.user_id || order.offer_code !== session.metadata.offer_code || order.livemode !== Boolean(session.livemode)
      || (order.stripe_checkout_session_id && order.stripe_checkout_session_id !== session.id)) throw new Error('COURSE_ORDER_MISMATCH')
    if (status === 'paid' && (session.payment_status !== 'paid' || changes.amount_total !== offer.cents || changes.currency !== 'eur')) {
      throw new Error('COURSE_PAYMENT_MISMATCH')
    }
    return updateOrderById(orderId, changes, { statuses })
  }
  if (orderId && (await findOrderById(orderId))?.user_id) throw new Error('COURSE_ORDER_MISMATCH')
  if (orderId) return updateOrderById(orderId, changes, { statuses })
  return updateOrderBySession(clean(session.id, 200), changes, { statuses })
}

const processEvent = async (event) => {
  const object = event.data?.object || {}
  switch (event.type) {
    case 'checkout.session.completed':
      return object.payment_status === 'paid'
        ? updateSessionOrder(object, 'paid', ['pending', 'checkout_open', 'processing', 'payment_failed', 'paid'])
        : updateSessionOrder(object, 'processing', ['pending', 'checkout_open', 'processing'])
    case 'checkout.session.async_payment_succeeded':
      return updateSessionOrder(object, 'paid', ['pending', 'checkout_open', 'processing', 'payment_failed', 'paid'])
    case 'checkout.session.async_payment_failed':
      return updateSessionOrder(object, 'payment_failed', ['pending', 'checkout_open', 'processing', 'payment_failed'])
    case 'checkout.session.expired':
      return updateSessionOrder(object, 'canceled', ['pending', 'checkout_open'])
    case 'invoice.paid': {
      const orderId = clean(object.metadata?.order_id, 80)
      if (!orderId || (await findOrderById(orderId))?.user_id) return
      return updateOrderById(orderId, {
        status: 'paid',
        stripe_invoice_id: clean(object.id, 200),
        stripe_customer_id: clean(object.customer, 200) || null,
        currency: clean(object.currency, 10) || null,
        amount_total: integerOrNull(object.total),
        paid_at: new Date().toISOString(),
      }, { statuses: ['pending', 'checkout_open', 'processing', 'payment_failed', 'paid'] })
    }
    case 'invoice.payment_failed': {
      const orderId = clean(object.metadata?.order_id, 80)
      if (orderId && !(await findOrderById(orderId))?.user_id) return updateOrderById(
        orderId,
        { status: 'payment_failed', stripe_invoice_id: clean(object.id, 200) },
        { statuses: ['pending', 'checkout_open', 'processing', 'payment_failed'] },
      )
      return
    }
    case 'charge.refunded': {
      const paymentIntentId = clean(object.payment_intent, 200)
      if (!paymentIntentId) return
      const fullyRefunded = Boolean(object.refunded) || (Number.isSafeInteger(object.amount_refunded) && object.amount_refunded >= object.amount)
      return updateOrderByPaymentIntent(paymentIntentId, {
        status: fullyRefunded ? 'refunded' : 'partially_refunded',
        refunded_amount: integerOrNull(object.amount_refunded),
      }, {
        statuses: fullyRefunded ? ['paid', 'partially_refunded', 'refunded'] : ['paid', 'partially_refunded'],
      })
    }
    case 'credit_note.created':
      return
    default:
      return
  }
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ received: false })
  }

  let eventId = ''
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret) throw new Error('STRIPE_WEBHOOK_SECRET_REQUIRED')
    const payload = await readRawBody(request)
    verifyStripeSignature({ payload, signatureHeader: request.headers['stripe-signature'], secret: webhookSecret })
    const event = JSON.parse(payload)
    eventId = clean(event.id, 200)
    if (!/^evt_[a-zA-Z0-9]+$/.test(eventId) || !clean(event.type, 120)) throw new Error('INVALID_STRIPE_EVENT')
    assertLivemode(event.livemode)

    const claimed = await claimWebhookEvent({
      id: eventId,
      type: clean(event.type, 120),
      livemode: Boolean(event.livemode),
      objectId: clean(event.data?.object?.id, 200),
    })
    if (!claimed) return response.status(200).json({ received: true, duplicate: true })

    await processEvent(event)
    await completeWebhookEvent(eventId)
    return response.status(200).json({ received: true })
  } catch (error) {
    if (eventId) await failWebhookEvent(eventId, error.message).catch(() => {})
    const signatureError = ['INVALID_STRIPE_SIGNATURE', 'STALE_STRIPE_SIGNATURE', 'INVALID_STRIPE_EVENT', 'STRIPE_EVENT_ENVIRONMENT_MISMATCH'].includes(error.message)
    console.error('Stripe webhook failed:', error.message)
    return response.status(signatureError ? 400 : 500).json({ received: false })
  }
}
