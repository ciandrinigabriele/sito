import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { Readable } from 'node:stream'
import test from 'node:test'

import checkoutHandler from '../api/stripe-checkout.js'
import statusHandler from '../api/stripe-status.js'
import webhookHandler from '../api/stripe-webhook.js'
import {
  createCheckoutForm,
  getOffer,
  getStripeSecretKey,
  isCheckoutSessionId,
  parseOfferCatalog,
  publicPaymentStatus,
  verifyStripeSignature,
} from '../server-lib/stripe-core.js'

const responseMock = () => ({
  headers: {},
  statusCode: 200,
  payload: null,
  setHeader(name, value) { this.headers[name] = value },
  status(code) { this.statusCode = code; return this },
  json(payload) { this.payload = payload; return this },
})

test('il catalogo accetta solo codici e Price ID Stripe validi', () => {
  const catalog = parseOfferCatalog(JSON.stringify({
    'percorso-standard': { priceId: 'price_123Abc', createInvoice: true },
  }))
  assert.equal(catalog.get('percorso-standard').priceId, 'price_123Abc')
  assert.equal(getOffer('percorso-standard', JSON.stringify({ 'percorso-standard': 'price_123Abc' })).code, 'percorso-standard')
  assert.throws(() => parseOfferCatalog('{"offerta":"99.00"}'), /STRIPE_CATALOG_INVALID/)
})

test('Checkout usa solo Price ID lato server e non accetta un importo dal browser', () => {
  process.env.STRIPE_SITE_URL = 'https://www.gabrieleciandrini.com'
  const form = createCheckoutForm({
    orderId: '11111111-1111-4111-8111-111111111111',
    offer: { code: 'percorso-standard', priceId: 'price_123Abc', createInvoice: true },
    customerEmail: 'cliente@example.com',
  })
  assert.equal(form.get('line_items[0][price]'), 'price_123Abc')
  assert.equal(form.get('line_items[0][quantity]'), '1')
  assert.equal(form.get('invoice_creation[enabled]'), 'true')
  assert.equal(form.has('amount'), false)
  assert.match(form.get('success_url'), /\{CHECKOUT_SESSION_ID\}/)
})

test('la firma webhook valida il corpo esatto e rifiuta firme scadute', () => {
  const payload = '{"id":"evt_test","livemode":false}'
  const secret = 'whsec_test'
  const timestamp = 1_800_000_000
  const signature = crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex')
  const header = `t=${timestamp},v1=${signature}`
  assert.equal(verifyStripeSignature({ payload, signatureHeader: header, secret, now: timestamp * 1000 }), true)
  assert.throws(() => verifyStripeSignature({ payload: `${payload} `, signatureHeader: header, secret, now: timestamp * 1000 }), /INVALID_STRIPE_SIGNATURE/)
  assert.throws(() => verifyStripeSignature({ payload, signatureHeader: header, secret, now: (timestamp + 301) * 1000 }), /STALE_STRIPE_SIGNATURE/)
})

test('sandbox e live non possono usare la chiave dell’altro ambiente', () => {
  process.env.STRIPE_ENVIRONMENT = 'sandbox'
  process.env.STRIPE_SECRET_KEY = 'rk_test_example'
  assert.equal(getStripeSecretKey(), 'rk_test_example')
  process.env.STRIPE_SECRET_KEY = 'rk_live_example'
  assert.throws(() => getStripeSecretKey(), /STRIPE_KEY_ENVIRONMENT_MISMATCH/)
})

test('lo stato pubblico non espone e-mail, importi o identificativi cliente', () => {
  const result = publicPaymentStatus({
    status: 'complete',
    payment_status: 'paid',
    customer_details: { email: 'privato@example.com' },
    amount_total: 10000,
    metadata: { offer_code: 'percorso-standard', note: 'dato da non esporre' },
  })
  assert.deepEqual(result, { status: 'complete', paymentStatus: 'paid', offerCode: 'percorso-standard' })
  assert.equal(isCheckoutSessionId('cs_test_Abc123'), true)
  assert.equal(isCheckoutSessionId('pi_Abc123'), false)
})

test('gli endpoint rifiutano origine, sessione e firma non valide prima di chiamare Stripe', async () => {
  const originalError = console.error
  console.error = () => {}
  try {
    const checkoutResponse = responseMock()
    await checkoutHandler({ method: 'POST', headers: { origin: 'https://evil.example' }, body: {} }, checkoutResponse)
    assert.equal(checkoutResponse.statusCode, 400)
    assert.equal(checkoutResponse.payload.error, 'INVALID_REQUEST')

    const statusResponse = responseMock()
    await statusHandler({ method: 'GET', query: { session_id: 'pi_not_a_session' } }, statusResponse)
    assert.equal(statusResponse.statusCode, 400)
    assert.equal(statusResponse.payload.error, 'INVALID_SESSION')

    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test'
    const webhookRequest = Readable.from(['{}'])
    webhookRequest.method = 'POST'
    webhookRequest.headers = { 'stripe-signature': 't=1,v1=deadbeef' }
    const webhookResponse = responseMock()
    await webhookHandler(webhookRequest, webhookResponse)
    assert.equal(webhookResponse.statusCode, 400)
    assert.deepEqual(webhookResponse.payload, { received: false })
  } finally {
    console.error = originalError
  }
})
