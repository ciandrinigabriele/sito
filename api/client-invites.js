import crypto from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
const anonKey = process.env.VITE_SUPABASE_ANON_KEY
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex')
const bearer = (request) => (request.headers.authorization || '').replace(/^Bearer\s+/i, '')
const siteOrigin = (process.env.CLIENT_AREA_SITE_URL || process.env.STRIPE_SITE_URL || 'https://gabrieleciandrini.com').replace(/\/+$/, '')
const uuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''))

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (!url || !serviceKey || !anonKey) return response.status(503).json({ error: 'Servizio non configurato.' })
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  const action = request.query.action
  try {
    if (action === 'validate' && request.method === 'GET') {
      const token = String(request.query.token || '')
      if (token.length < 32) return response.status(404).json({ error: 'Invito non valido.' })
      const { data } = await admin.from('client_invitations').select('email,expires_at,used_at,revoked_at').eq('token_hash', hash(token)).maybeSingle()
      if (!data || data.used_at || data.revoked_at || new Date(data.expires_at) <= new Date()) return response.status(404).json({ error: 'Invito non valido o scaduto.' })
      if (request.query.email && data.email && data.email.toLowerCase() !== String(request.query.email).toLowerCase()) return response.status(403).json({ error: 'L’invito è associato a un altro indirizzo e-mail.' })
      return response.json({ valid: true, email: data.email })
    }

    const token = bearer(request)
    const { data: authData, error: authError } = await admin.auth.getUser(token)
    if (authError || !authData.user) return response.status(401).json({ error: 'Sessione non valida.' })
    const user = authData.user

    if (action === 'claim' && request.method === 'POST') {
      const inviteToken = String(request.body?.token || '')
      if (inviteToken.length < 32) return response.status(403).json({ error: 'L’invito non può essere utilizzato.' })
      const { data: invite } = await admin.from('client_invitations').select('*').eq('token_hash', hash(inviteToken)).maybeSingle()
      if (!invite || invite.used_at || invite.revoked_at || new Date(invite.expires_at) <= new Date() || invite.email.toLowerCase() !== user.email.toLowerCase()) return response.status(403).json({ error: 'L’invito non può essere utilizzato.' })
      const now = new Date().toISOString()
      const { error: profileError } = await admin.from('client_profiles').upsert({ id: user.id, full_name: String(request.body?.name || user.user_metadata?.full_name || '').slice(0, 120), is_active: true, invitation_id: invite.id, updated_at: now })
      if (profileError) throw profileError
      const { error: inviteError } = await admin.from('client_invitations').update({ used_at: now, used_by: user.id }).eq('id', invite.id).is('used_at', null)
      if (inviteError) throw inviteError
      await admin.from('client_journeys').upsert({ user_id: user.id })
      return response.json({ claimed: true })
    }

    const { data: profile } = await admin.from('client_profiles').select('role,is_active').eq('id', user.id).maybeSingle()
    if (profile?.role !== 'admin' || !profile.is_active) return response.status(403).json({ error: 'Funzione riservata all’amministratore.' })

    if (action === 'create' && request.method === 'POST') {
      const email = String(request.body?.email || '').trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response.status(400).json({ error: 'Indirizzo e-mail non valido.' })
      const days = Math.min(30, Math.max(1, Number(request.body?.expiresInDays) || 7))
      const raw = crypto.randomBytes(32).toString('base64url')
      const expiresAt = new Date(Date.now() + days * 86400000).toISOString()
      const { error: revokeError } = await admin.from('client_invitations').update({ revoked_at: new Date().toISOString() }).eq('email', email).is('used_at', null).is('revoked_at', null)
      if (revokeError) throw revokeError
      const { error } = await admin.from('client_invitations').insert({ email, token_hash: hash(raw), expires_at: expiresAt, created_by: user.id })
      if (error) throw error
      return response.status(201).json({ inviteUrl: `${siteOrigin}/area-clienti/invito/?invito=${raw}`, expiresAt })
    }

    if (action === 'list' && request.method === 'GET') {
      const [{ data: profiles }, { data: usersData }, { data: invitations }] = await Promise.all([
        admin.from('client_profiles').select('id,full_name,role,is_active,created_at,updated_at').order('created_at', { ascending: false }),
        admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
        admin.from('client_invitations').select('id,email,expires_at,used_at,revoked_at,created_at').order('created_at', { ascending: false }).limit(100),
      ])
      const users = new Map((usersData?.users || []).map((item) => [item.id, item]))
      const ids = (profiles || []).filter((item) => item.role === 'client').map((item) => item.id)
      const { data: journeys } = ids.length ? await admin.from('client_journeys').select('user_id,progress').in('user_id', ids) : { data: [] }
      const progress = new Map((journeys || []).map((item) => [item.user_id, Math.round(Object.values(item.progress || {}).filter(Boolean).length / 3 * 100)]))
      return response.json({
        clients: (profiles || []).filter((item) => item.role === 'client').map((item) => ({ ...item, email: users.get(item.id)?.email || '', last_sign_in_at: users.get(item.id)?.last_sign_in_at || null, progress: Math.min(100, progress.get(item.id) || 0) })),
        invitations: invitations || [],
      })
    }

    if (action === 'revoke-invite' && request.method === 'POST') {
      const invitationId = String(request.body?.id || '')
      if (!uuid(invitationId)) return response.status(400).json({ error: 'Invito non valido.' })
      const { data, error } = await admin.from('client_invitations').update({ revoked_at: new Date().toISOString() }).eq('id', invitationId).is('used_at', null).is('revoked_at', null).select('id').maybeSingle()
      if (error) throw error
      if (!data) return response.status(409).json({ error: 'L’invito non è più attivo.' })
      return response.json({ revoked: true })
    }

    if (action === 'detail' && request.method === 'GET') {
      const userId = String(request.query.userId || '')
      const [{ data: client }, { data: journey }, { data: assignments }] = await Promise.all([
        admin.from('client_profiles').select('id,full_name,is_active,created_at,updated_at').eq('id', userId).eq('role', 'client').maybeSingle(),
        admin.from('client_journeys').select('respira,immagina,agisci,progress,created_at,updated_at').eq('user_id', userId).maybeSingle(),
        admin.from('client_material_assignments').select('material_id,assigned_at,opened_at,completed_at').eq('user_id', userId),
      ])
      if (!client) return response.status(404).json({ error: 'Cliente non trovato.' })
      const { data: userData } = await admin.auth.admin.getUserById(userId)
      return response.json({ client: { ...client, email: userData?.user?.email || '', last_sign_in_at: userData?.user?.last_sign_in_at || null }, journey: journey || { respira: {}, immagina: {}, agisci: {}, progress: {} }, assignments: assignments || [] })
    }

    if (action === 'revoke' && request.method === 'POST') {
      const userId = String(request.body?.userId || '')
      if (!uuid(userId)) return response.status(400).json({ error: 'Cliente non valido.' })
      const isActive = Boolean(request.body?.isActive)
      const { error } = await admin.from('client_profiles').update({ is_active: isActive, updated_at: new Date().toISOString() }).eq('id', userId).eq('role', 'client')
      if (error) throw error
      return response.json({ updated: true })
    }
    return response.status(405).json({ error: 'Operazione non disponibile.' })
  } catch (error) {
    console.error('client-invites', error?.code || error?.name || 'error')
    return response.status(500).json({ error: 'Operazione non riuscita.' })
  }
}
