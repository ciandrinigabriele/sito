import { assertLivemode, isCheckoutSessionId, publicPaymentStatus, stripeRequest } from '../server-lib/stripe-core.js'

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' })
  }

  const sessionId = String(request.query?.session_id || '')
  if (!isCheckoutSessionId(sessionId)) return response.status(400).json({ ok: false, error: 'INVALID_SESSION' })

  try {
    const session = await stripeRequest(`checkout/sessions/${encodeURIComponent(sessionId)}`)
    assertLivemode(session.livemode)
    return response.status(200).json({ ok: true, ...publicPaymentStatus(session) })
  } catch (error) {
    console.error('Stripe status failed:', error.message, error.requestId || '')
    return response.status(error.message === 'STRIPE_API_404' ? 404 : 500).json({ ok: false, error: 'STATUS_UNAVAILABLE' })
  }
}
