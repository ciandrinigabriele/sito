import { supabase } from './supabase'

export const clientCheckoutEnabled = import.meta.env.VITE_CLIENT_CHECKOUT_ENABLED === 'true'

export async function readCourseAccess() {
  const { data, error } = await supabase.rpc('client_course_access')
  if (error || !data) throw new Error('Impossibile verificare gli acquisti del tuo account.')
  return data
}

export async function readAccountCompass(userId) {
  const { data, error } = await supabase.from('client_compasses').select('draft,revision').eq('user_id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function saveAccountCompass(userId, draft, revision) {
  const table = supabase.from('client_compasses')
  const record = { draft, revision: revision + 1, updated_at: new Date().toISOString() }
  const request = revision
    ? table.update(record).eq('user_id', userId).eq('revision', revision)
    : table.upsert({ user_id: userId, ...record }, { onConflict: 'user_id', ignoreDuplicates: true })
  const { data, error } = await request.select('revision').maybeSingle()
  if (error) throw error
  if (!data) throw new Error('COMPASS_CHANGED')
  return data.revision
}
