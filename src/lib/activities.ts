import { supabase } from '../lib/supabaseClient'

export type ActivityKind = 'CALL' | 'SMS' | 'EMAIL' | 'NOTE'

export async function logActivity(params: {
  leadId: number
  type: ActivityKind
  note?: string
}) {
  const { data: au, error: authErr } = await supabase.auth.getUser()
  if (authErr) throw authErr
  const uid = au?.user?.id
  if (!uid) throw new Error('No authenticated user')

  const { error } = await supabase.from('activities').insert({
    lead_id: params.leadId,
    user_id: uid,                 // <- obligatorio por RLS
    type: params.type,
    note: params.note?.trim() || null,
  })
  if (error) throw error
}
