import crypto from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
const bearer = (request) => (request.headers.authorization || '').replace(/^Bearer\s+/i, '')
const safeName = (value) => String(value || 'materiale').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'materiale'
const uuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''))
const storedPath = (value) => /^[0-9a-f-]{36}\/[a-zA-Z0-9._-]{1,100}$/.test(String(value || ''))
const safeExternalUrl = (value) => {
  if (!value) return null
  try {
    const parsed = new URL(String(value))
    return ['https:', 'http:'].includes(parsed.protocol) && parsed.hostname ? parsed.toString() : null
  } catch { return null }
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (!url || !serviceKey) return response.status(503).json({ error: 'Servizio non configurato.' })
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  try {
    const { data: authData, error: authError } = await admin.auth.getUser(bearer(request))
    if (authError || !authData.user) return response.status(401).json({ error: 'Sessione non valida.' })
    const user = authData.user
    const { data: profile } = await admin.from('client_profiles').select('role,is_active').eq('id', user.id).maybeSingle()
    if (!profile?.is_active) return response.status(403).json({ error: 'Accesso non attivo.' })
    const isAdmin = profile.role === 'admin'
    const action = String(request.query.action || 'list')

    if (action === 'list' && request.method === 'GET') {
      if (isAdmin) {
        const [{ data: materials }, { data: assignments }] = await Promise.all([
          admin.from('client_materials').select('*').order('created_at', { ascending: false }),
          admin.from('client_material_assignments').select('*'),
        ])
        return response.json({ materials: (materials || []).map((item) => ({ ...item, assignments: (assignments || []).filter((row) => row.material_id === item.id) })) })
      }
      const { data: assignments } = await admin.from('client_material_assignments').select('material_id,assigned_at,opened_at,completed_at').eq('user_id', user.id).order('assigned_at', { ascending: false })
      const ids = (assignments || []).map((item) => item.material_id)
      if (!ids.length) return response.json({ materials: [] })
      const { data: materials } = await admin.from('client_materials').select('id,title,description,kind,external_url,created_at').in('id', ids).eq('is_published', true)
      const byId = new Map((materials || []).map((item) => [item.id, item]))
      return response.json({ materials: (assignments || []).flatMap((assignment) => byId.has(assignment.material_id) ? [{ ...byId.get(assignment.material_id), ...assignment }] : []) })
    }

    if (action === 'prepare-upload' && request.method === 'POST') {
      if (!isAdmin) return response.status(403).json({ error: 'Funzione riservata.' })
      const filename = safeName(request.body?.filename)
      const path = `${crypto.randomUUID()}/${filename}`
      const { data, error } = await admin.storage.from('client-materials').createSignedUploadUrl(path)
      if (error) throw error
      return response.status(201).json({ path, token: data.token })
    }

    if (action === 'create' && request.method === 'POST') {
      if (!isAdmin) return response.status(403).json({ error: 'Funzione riservata.' })
      const title = String(request.body?.title || '').trim().slice(0, 160)
      const description = String(request.body?.description || '').trim().slice(0, 1200)
      const kind = ['note','pdf','audio','video','link'].includes(request.body?.kind) ? request.body.kind : 'note'
      const filePath = request.body?.filePath ? String(request.body.filePath).slice(0, 260) : null
      const externalUrl = safeExternalUrl(request.body?.externalUrl ? String(request.body.externalUrl).slice(0, 1000) : null)
      const userIds = [...new Set((request.body?.userIds || []).map(String).filter(uuid))]
      if (title.length < 2 || !userIds.length || (filePath && !storedPath(filePath)) || (request.body?.externalUrl && !externalUrl) || (kind !== 'note' && !filePath && !externalUrl)) return response.status(400).json({ error: 'Completa titolo, destinatari e contenuto con dati validi.' })
      const { data: recipients, error: recipientError } = await admin.from('client_profiles').select('id').in('id', userIds).eq('role', 'client').eq('is_active', true)
      if (recipientError) throw recipientError
      if ((recipients || []).length !== userIds.length) return response.status(400).json({ error: 'Uno o più destinatari non sono clienti attivi.' })
      const { data: material, error } = await admin.from('client_materials').insert({ title, description, kind, file_path: filePath, external_url: externalUrl, created_by: user.id }).select().single()
      if (error) throw error
      const { error: assignmentError } = await admin.from('client_material_assignments').insert(userIds.map((userId) => ({ material_id: material.id, user_id: userId })))
      if (assignmentError) throw assignmentError
      return response.status(201).json({ material })
    }

    if (action === 'access' && request.method === 'GET') {
      const materialId = String(request.query.id || '')
      if (!uuid(materialId)) return response.status(400).json({ error: 'Materiale non valido.' })
      const { data: material } = await admin.from('client_materials').select('*').eq('id', materialId).eq('is_published', true).maybeSingle()
      if (!material) return response.status(404).json({ error: 'Materiale non disponibile.' })
      if (!isAdmin) {
        const { data: assignment } = await admin.from('client_material_assignments').select('material_id').eq('material_id', materialId).eq('user_id', user.id).maybeSingle()
        if (!assignment) return response.status(403).json({ error: 'Materiale non assegnato.' })
        await admin.from('client_material_assignments').update({ opened_at: new Date().toISOString() }).eq('material_id', materialId).eq('user_id', user.id)
      }
      if (material.external_url) {
        const externalUrl = safeExternalUrl(material.external_url)
        if (!externalUrl) return response.status(404).json({ error: 'Collegamento non disponibile.' })
        return response.json({ url: externalUrl })
      }
      const { data, error } = await admin.storage.from('client-materials').createSignedUrl(material.file_path, 600)
      if (error) throw error
      return response.json({ url: data.signedUrl })
    }

    if (action === 'complete' && request.method === 'POST') {
      if (isAdmin) return response.status(400).json({ error: 'Operazione riservata al cliente.' })
      const materialId = String(request.body?.id || '')
      if (!uuid(materialId)) return response.status(400).json({ error: 'Materiale non valido.' })
      const completedAt = request.body?.completed ? new Date().toISOString() : null
      const { error } = await admin.from('client_material_assignments').update({ completed_at: completedAt, opened_at: new Date().toISOString() }).eq('material_id', materialId).eq('user_id', user.id)
      if (error) throw error
      return response.json({ updated: true, completedAt })
    }

    if (action === 'archive' && request.method === 'POST') {
      if (!isAdmin) return response.status(403).json({ error: 'Funzione riservata.' })
      const materialId = String(request.body?.id || '')
      if (!uuid(materialId)) return response.status(400).json({ error: 'Materiale non valido.' })
      const { error } = await admin.from('client_materials').update({ is_published: false, updated_at: new Date().toISOString() }).eq('id', materialId)
      if (error) throw error
      return response.json({ updated: true })
    }
    return response.status(405).json({ error: 'Operazione non disponibile.' })
  } catch (error) {
    console.error('client-materials', error?.code || error?.name || 'error')
    return response.status(500).json({ error: 'Operazione non riuscita.' })
  }
}
