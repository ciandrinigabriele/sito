const requiredConfig = () => {
  const url = String(process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) throw new Error('PAYMENT_STORE_NOT_CONFIGURED')
  return { url, serviceKey }
}

const request = async (path, { method = 'GET', body, prefer } = {}) => {
  const { url, serviceKey } = requiredConfig()
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const payload = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(`PAYMENT_STORE_${response.status}`)
    error.status = response.status
    throw error
  }
  return payload
}

export const findOrderByIdempotencyKey = async (idempotencyKey) => {
  const rows = await request(`stripe_orders?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&select=*&limit=1`)
  return rows?.[0] || null
}

export const findOrderById = async (id) => {
  const rows = await request(`stripe_orders?id=eq.${encodeURIComponent(id)}&select=*&limit=1`)
  return rows?.[0] || null
}

export const findOpenCourseOrder = async (userId, livemode) => {
  const rows = await request(`stripe_orders?user_id=eq.${encodeURIComponent(userId)}&livemode=eq.${livemode}&offer_code=in.(bussola,ria,ria-upgrade)&status=in.(pending,checkout_open,processing)&select=*&limit=1`)
  return rows?.[0] || null
}

export const createOrder = async ({ id, idempotencyKey, offerCode, customerEmail, livemode, userId }) => {
  try {
    const rows = await request('stripe_orders', {
      method: 'POST',
      body: { id, idempotency_key: idempotencyKey, offer_code: offerCode, customer_email: customerEmail || null, livemode, ...(userId ? { user_id: userId } : {}) },
      prefer: 'return=representation',
    })
    return rows?.[0]
  } catch (error) {
    if (error.status !== 409) throw error
    return await findOrderByIdempotencyKey(idempotencyKey) || (userId ? findOpenCourseOrder(userId, livemode) : null)
  }
}

export async function getCourseCustomer(authorization) {
  const token = typeof authorization === 'string' && /^Bearer [^\s]+$/i.test(authorization) ? authorization : null
  if (!token) throw new Error('COURSE_LOGIN_REQUIRED')
  const url = String(process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('PAYMENT_STORE_NOT_CONFIGURED')
  const headers = { apikey: key, Authorization: token, 'Content-Type': 'application/json' }
  const identity = await fetch(`${url}/auth/v1/user`, { headers })
  if (identity.status === 401 || identity.status === 403) throw new Error('COURSE_LOGIN_REQUIRED')
  if (!identity.ok) throw new Error('COURSE_ACCOUNT_UNAVAILABLE')
  const user = await identity.json()
  if (!user?.id || !user.email_confirmed_at || !user.email) throw new Error('COURSE_LOGIN_REQUIRED')
  const membership = await fetch(`${url}/rest/v1/rpc/client_course_access`, { method: 'POST', headers, body: '{}' })
  if (!membership.ok) throw new Error('COURSE_ACCOUNT_UNAVAILABLE')
  const access = await membership.json()
  if (typeof access?.livemode !== 'boolean') throw new Error('COURSE_ACCOUNT_UNAVAILABLE')
  return { id: user.id, email: user.email, access }
}

const statusFilter = (statuses = []) => statuses.length
  ? `&status=in.(${statuses.map((status) => encodeURIComponent(status)).join(',')})`
  : ''

export const updateOrderById = async (id, changes, { statuses } = {}) => request(`stripe_orders?id=eq.${encodeURIComponent(id)}${statusFilter(statuses)}`, {
  method: 'PATCH',
  body: { ...changes, updated_at: new Date().toISOString() },
  prefer: 'return=minimal',
})

export const updateOrderBySession = async (sessionId, changes, { statuses } = {}) => request(`stripe_orders?stripe_checkout_session_id=eq.${encodeURIComponent(sessionId)}${statusFilter(statuses)}`, {
  method: 'PATCH',
  body: { ...changes, updated_at: new Date().toISOString() },
  prefer: 'return=minimal',
})

export const updateOrderByPaymentIntent = async (paymentIntentId, changes, { statuses } = {}) => request(`stripe_orders?stripe_payment_intent_id=eq.${encodeURIComponent(paymentIntentId)}${statusFilter(statuses)}`, {
  method: 'PATCH',
  body: { ...changes, updated_at: new Date().toISOString() },
  prefer: 'return=minimal',
})

export const claimWebhookEvent = async ({ id, type, livemode, objectId }) => {
  try {
    await request('stripe_webhook_events', {
      method: 'POST',
      body: { stripe_event_id: id, event_type: type, livemode, object_id: objectId || null, status: 'processing' },
      prefer: 'return=minimal',
    })
    return true
  } catch (error) {
    if (error.status !== 409) throw error
    const rows = await request(`stripe_webhook_events?stripe_event_id=eq.${encodeURIComponent(id)}&select=status&limit=1`)
    if (rows?.[0]?.status !== 'failed') return false
    const claimed = await request(`stripe_webhook_events?stripe_event_id=eq.${encodeURIComponent(id)}&status=eq.failed`, {
      method: 'PATCH',
      body: { status: 'processing', error_code: null },
      prefer: 'return=representation',
    })
    return Boolean(claimed?.length)
  }
}

export const completeWebhookEvent = async (id) => request(`stripe_webhook_events?stripe_event_id=eq.${encodeURIComponent(id)}`, {
  method: 'PATCH',
  body: { status: 'processed', processed_at: new Date().toISOString(), error_code: null },
  prefer: 'return=minimal',
})

export const failWebhookEvent = async (id, errorCode) => request(`stripe_webhook_events?stripe_event_id=eq.${encodeURIComponent(id)}`, {
  method: 'PATCH',
  body: { status: 'failed', error_code: String(errorCode || 'PROCESSING_FAILED').slice(0, 120) },
  prefer: 'return=minimal',
})
