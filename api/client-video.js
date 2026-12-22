import { createClient } from '@supabase/supabase-js'
import { getCourseCustomer } from '../server-lib/stripe-store.js'
import { courseMediaFile } from '../src/course-media.js'
import { compassMembership } from '../src/compass/compass-membership.js'

export async function serveCourseVideo(request, response, { env, makeClient, readCustomer }) {
  response.setHeader('Cache-Control', 'no-store')
  const kind = request.query?.tipo === 'sottotitoli' ? 'captions' : 'video'
  const path = courseMediaFile(kind, request.query?.track)
  if (request.method !== 'GET' || !path) return response.status(404).json({ error: 'Video non disponibile.' })
  const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL
  const secret = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !secret) return response.status(503).json({ error: 'Servizio non configurato.' })
  const admin = makeClient(url, secret, { auth: { persistSession: false } })
  const authorization = request.headers.authorization || ''
  const { data: auth } = await admin.auth.getUser(authorization.replace(/^Bearer\s+/i, ''))
  if (!auth.user) return response.status(401).json({ error: 'Sessione non valida.' })
  const { data: profile } = await admin.from('client_profiles').select('*').eq('id', auth.user.id).maybeSingle()
  if (!profile?.is_active) return response.status(403).json({ error: 'Accesso non attivo.' })
  if (env.STRIPE_COURSE_CHECKOUT_ENABLED !== 'true' && !compassMembership(profile).ria) return response.status(403).json({ error: 'Questo video è incluso nel percorso completo.' })
  if (env.STRIPE_COURSE_CHECKOUT_ENABLED === 'true') {
    try {
      const { access } = await readCustomer(authorization)
      if (access.blocked || !access.ria) return response.status(403).json({ error: 'Questo video è incluso nel percorso completo.' })
    } catch { return response.status(503).json({ error: 'Impossibile verificare il tuo accesso.' }) }
  }
  const bucket = admin.storage.from('client-video')
  if (request.query?.disponibile === '1') {
    const { data, error } = await bucket.info(path)
    return error || !data ? response.status(404).json({ error: 'Video non disponibile.' }) : response.json({ available: true })
  }
  const expiresIn = 3600
  const { data, error } = await bucket.createSignedUrl(path, expiresIn)
  return error || !data?.signedUrl ? response.status(404).json({ error: 'Video non disponibile.' }) : response.json({ url: data.signedUrl, expiresIn })
}

export default function handler(request, response) {
  return serveCourseVideo(request, response, { env: process.env, makeClient: createClient, readCustomer: getCourseCustomer })
}
