import crypto from 'node:crypto'
import { courseOffer, coursePurchaseLink } from '../src/course-offers.js'

const OFFER_CODE_PATTERN = /^[a-z0-9][a-z0-9_-]{1,63}$/
const PRICE_ID_PATTERN = /^price_[a-zA-Z0-9]+$/
const SESSION_ID_PATTERN = /^cs_(?:test|live)_[a-zA-Z0-9]+$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const ALLOWED_ORIGIN = /^https:\/\/(?:www\.)?gabrieleciandrini\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i

export const STRIPE_API_VERSION = process.env.STRIPE_API_VERSION || '2026-02-25.clover'

export const clean = (value, max = 500) => String(value || '').trim().slice(0, max)

export const parseJsonBody = (request, maxBytes = 20_000) => {
  if (typeof request.body === 'object' && request.body !== null) return request.body
  if (typeof request.body !== 'string') throw new Error('INVALID_JSON')
  if (Buffer.byteLength(request.body, 'utf8') > maxBytes) throw new Error('BODY_TOO_LARGE')
  return JSON.parse(request.body)
}

export const assertAllowedOrigin = (request) => {
  const origin = clean(request.headers.origin, 300)
  if (!origin || !ALLOWED_ORIGIN.test(origin)) throw new Error('ORIGIN_NOT_ALLOWED')
  return origin
}

export const getStripeEnvironment = () => {
  const environment = clean(process.env.STRIPE_ENVIRONMENT, 20).toLowerCase()
  if (!['sandbox', 'live'].includes(environment)) throw new Error('STRIPE_ENVIRONMENT_REQUIRED')
  return environment
}

export const getStripeSecretKey = () => {
  const secretKey = clean(process.env.STRIPE_SECRET_KEY, 500)
  const environment = getStripeEnvironment()
  const isTestKey = /^(?:sk|rk)_test_/.test(secretKey)
  const isLiveKey = /^(?:sk|rk)_live_/.test(secretKey)
  if (!secretKey || (environment === 'sandbox' && !isTestKey) || (environment === 'live' && !isLiveKey)) {
    throw new Error('STRIPE_KEY_ENVIRONMENT_MISMATCH')
  }
  return secretKey
}

export const assertLivemode = (livemode) => {
  const expected = getStripeEnvironment() === 'live'
  if (Boolean(livemode) !== expected) throw new Error('STRIPE_EVENT_ENVIRONMENT_MISMATCH')
}

export const getSiteUrl = () => {
  const value = clean(process.env.STRIPE_SITE_URL, 300).replace(/\/$/, '')
  if (!value || !ALLOWED_ORIGIN.test(value)) throw new Error('STRIPE_SITE_URL_INVALID')
  return value
}

export const parseOfferCatalog = (raw = process.env.STRIPE_OFFER_CATALOG) => {
  let parsed
  try {
    parsed = JSON.parse(raw || '')
  } catch {
    throw new Error('STRIPE_CATALOG_INVALID')
  }
  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw new Error('STRIPE_CATALOG_INVALID')

  const catalog = new Map()
  for (const [rawCode, rawOffer] of Object.entries(parsed)) {
    const code = clean(rawCode, 64).toLowerCase()
    const offer = typeof rawOffer === 'string' ? { priceId: rawOffer } : rawOffer
    if (!OFFER_CODE_PATTERN.test(code) || !offer || typeof offer !== 'object' || !PRICE_ID_PATTERN.test(clean(offer.priceId, 120))) {
      throw new Error('STRIPE_CATALOG_INVALID')
    }
    catalog.set(code, {
      priceId: clean(offer.priceId, 120),
      createInvoice: Boolean(offer.createInvoice),
    })
  }
  if (!catalog.size) throw new Error('STRIPE_CATALOG_EMPTY')
  return catalog
}

export const getOffer = (rawCode, rawCatalog) => {
  const code = clean(rawCode, 64).toLowerCase()
  if (!OFFER_CODE_PATTERN.test(code)) throw new Error('OFFER_NOT_FOUND')
  const offer = parseOfferCatalog(rawCatalog).get(code)
  if (!offer) throw new Error('OFFER_NOT_FOUND')
  return { code, ...offer }
}

export const validateCheckoutInput = (body) => {
  const idempotencyKey = clean(body.idempotencyKey, 80)
  const customerEmail = clean(body.customerEmail, 200).toLowerCase()
  if (!UUID_PATTERN.test(idempotencyKey)) throw new Error('INVALID_IDEMPOTENCY_KEY')
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) throw new Error('INVALID_EMAIL')
  const course = courseOffer(body.offerCode)
  return { idempotencyKey, customerEmail, offer: course ? { code: body.offerCode, ...course } : getOffer(body.offerCode) }
}

export const isCheckoutSessionId = (value) => SESSION_ID_PATTERN.test(clean(value, 200))

const appendFormValue = (form, key, value) => {
  if (value === undefined || value === null || value === '') return
  form.append(key, String(value))
}

export const createCheckoutForm = ({ orderId, offer, customerEmail }) => {
  const siteUrl = getSiteUrl()
  const form = new URLSearchParams()
  appendFormValue(form, 'mode', 'payment')
  appendFormValue(form, 'locale', 'it')
  if (offer.cents) {
    appendFormValue(form, 'line_items[0][price_data][currency]', 'eur')
    appendFormValue(form, 'line_items[0][price_data][unit_amount]', offer.cents)
    appendFormValue(form, 'line_items[0][price_data][product_data][name]', offer.name)
    appendFormValue(form, 'adaptive_pricing[enabled]', 'false')
    if (STRIPE_API_VERSION >= '2026-03-25') appendFormValue(form, 'integration_identifier', 'ria-checkout-gcobmfjg')
  } else {
    appendFormValue(form, 'line_items[0][price]', offer.priceId)
  }
  appendFormValue(form, 'line_items[0][quantity]', 1)
  appendFormValue(form, 'client_reference_id', orderId)
  appendFormValue(form, 'customer_email', customerEmail)
  appendFormValue(form, 'billing_address_collection', 'required')
  const returnPath = offer.cents ? `${coursePurchaseLink(offer.code)}&` : '/?'
  appendFormValue(form, 'success_url', `${siteUrl}${returnPath}pagamento=riuscito&session_id={CHECKOUT_SESSION_ID}`)
  appendFormValue(form, 'cancel_url', `${siteUrl}${returnPath}pagamento=annullato`)
  appendFormValue(form, 'metadata[order_id]', orderId)
  appendFormValue(form, 'metadata[offer_code]', offer.code)
  appendFormValue(form, 'payment_intent_data[metadata][order_id]', orderId)
  appendFormValue(form, 'payment_intent_data[metadata][offer_code]', offer.code)
  if (offer.createInvoice) appendFormValue(form, 'invoice_creation[enabled]', 'true')
  return form
}

export const stripeRequest = async (path, { method = 'GET', form, idempotencyKey } = {}) => {
  const headers = {
    Authorization: `Bearer ${getStripeSecretKey()}`,
    'Stripe-Version': STRIPE_API_VERSION,
  }
  if (form) headers['Content-Type'] = 'application/x-www-form-urlencoded'
  if (idempotencyKey) headers['Idempotency-Key'] = clean(idempotencyKey, 255)

  const response = await fetch(`https://api.stripe.com/v1/${path.replace(/^\//, '')}`, {
    method,
    headers,
    body: form?.toString(),
  })
  const requestId = response.headers.get('request-id') || ''
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(`STRIPE_API_${response.status}`)
    error.requestId = requestId
    error.stripeType = clean(payload?.error?.type, 80)
    throw error
  }
  return payload
}

export const readRawBody = async (request, maxBytes = 1_000_000) => {
  const chunks = []
  let total = 0
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buffer.length
    if (total > maxBytes) throw new Error('BODY_TOO_LARGE')
    chunks.push(buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export const verifyStripeSignature = ({ payload, signatureHeader, secret, now = Date.now(), toleranceSeconds = 300 }) => {
  const parts = clean(signatureHeader, 2000).split(',').map((part) => part.trim().split('='))
  const timestamp = Number(parts.find(([key]) => key === 't')?.[1])
  const signatures = parts.filter(([key]) => key === 'v1').map(([, value]) => value).filter(Boolean)
  if (!Number.isSafeInteger(timestamp) || !signatures.length || !secret) throw new Error('INVALID_STRIPE_SIGNATURE')
  if (Math.abs(Math.floor(now / 1000) - timestamp) > toleranceSeconds) throw new Error('STALE_STRIPE_SIGNATURE')

  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`, 'utf8').digest('hex')
  const expectedBuffer = Buffer.from(expected, 'hex')
  const matches = signatures.some((signature) => {
    if (!/^[0-9a-f]{64}$/i.test(signature)) return false
    return crypto.timingSafeEqual(expectedBuffer, Buffer.from(signature, 'hex'))
  })
  if (!matches) throw new Error('INVALID_STRIPE_SIGNATURE')
  return true
}

export const publicPaymentStatus = (session) => ({
  status: clean(session.status, 30),
  paymentStatus: clean(session.payment_status, 30),
  offerCode: clean(session.metadata?.offer_code, 64),
})
