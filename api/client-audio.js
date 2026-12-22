import { createClient } from '@supabase/supabase-js'
import { getCourseCustomer } from '../server-lib/stripe-store.js'
import { compassAudioTracks } from '../src/compass/compass-media.js'
import { courseMediaFile } from '../src/course-media.js'
import { compassMembership } from '../src/compass/compass-membership.js'

const trackPaths = new Map([['calma', 'respira/calma.mp3'], ...compassAudioTracks.map(({ key, path }) => [key, path])])
const ttl = 3600

export async function serveClientAudio(request, response, { env, makeClient, readCustomer }) {
  response.setHeader('Cache-Control', 'no-store')
  const track = request.query?.track
  const riaPath = courseMediaFile('audio', track)
  const path = trackPaths.get(track) || riaPath
  const checkOnly = request.query?.disponibile === '1' && track !== 'calma'
  if (request.method !== 'GET' || !path) return response.status(404).json({ error: 'Audio non disponibile.' })
  const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return response.status(503).json({ error: 'Servizio non configurato.' })
  const admin = makeClient(url, key, { auth: { persistSession: false } })
  const token = (request.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const { data: authData } = await admin.auth.getUser(token)
  if (!authData.user) return response.status(401).json({ error: 'Sessione non valida.' })
  const { data: profile } = await admin.from('client_profiles').select(riaPath ? '*' : 'is_active').eq('id', authData.user.id).maybeSingle()
  if (!profile?.is_active) return response.status(403).json({ error: 'Accesso non attivo.' })
  if (riaPath && env.STRIPE_COURSE_CHECKOUT_ENABLED !== 'true' && !compassMembership(profile).ria) return response.status(403).json({ error: 'Questo audio è incluso nel percorso completo.' })
  if (env.STRIPE_COURSE_CHECKOUT_ENABLED === 'true') {
    try {
      const { access } = await readCustomer(request.headers.authorization)
      if (access.blocked || !(access.ria || (track !== 'calma' && !riaPath && access.bussola))) {
        return response.status(403).json({ error: track === 'calma' || riaPath ? 'Questo audio è incluso nel percorso completo.' : 'Questo audio è incluso nella Bussola.' })
      }
    } catch {
      return response.status(503).json({ error: 'Impossibile verificare il tuo accesso.' })
    }
  }
  const bucket = admin.storage.from('client-audio')
  if (checkOnly) {
    const { data, error } = await bucket.info(path)
    if (error || !data) return response.status(404).json({ error: 'Audio non disponibile.' })
    return response.json({ available: true })
  }
  const { data, error } = await bucket.createSignedUrl(path, ttl)
  if (error || !data?.signedUrl) return response.status(404).json({ error: 'Audio non disponibile.' })
  return response.json({ url: data.signedUrl, expiresIn: ttl })
}

export default function handler(request, response) {
  return serveClientAudio(request, response, { env: process.env, makeClient: createClient, readCustomer: getCourseCustomer })
}
