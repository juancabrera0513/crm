// src/lib/kpis.ts
import { supabase } from '../lib/supabaseClient'

/**
 * Marca un "touch" al lead por el canal indicado.
 * - Inserta activity (call | email | contact_attempt)
 * - Si el lead está en NEW => lo pasa a CONTACTED (una sola vez)
 * Esto garantiza el KPI por lead único/semana.
 */
async function touchLeadAndMaybeContacted(
  leadId: string,
  type: 'call' | 'email' | 'contact_attempt',
  note?: string
) {
  const { data: u } = await supabase.auth.getUser()
  const uid = u?.user?.id
  if (!uid) throw new Error('Not authenticated')

  // 1) log de actividad
  const { error: aErr } = await supabase.from('activities').insert({
    lead_id: leadId,
    user_id: uid,
    type,
    content: note ?? null,
  })
  if (aErr) throw aErr

  // 2) si estaba en NEW => CONTACTED
  const { error: upErr } = await supabase
    .from('leads')
    .update({ status: 'CONTACTED' })
    .eq('id', leadId)
    .eq('status', 'NEW') // solo cambia si estaba en NEW
  if (upErr) throw upErr

  // 3) (opcional) deja un activity explícito de status_contacted si cambió
  // no es obligatorio para KPI (igual cuenta por distinct lead_id con el paso 1)
}

export async function logCall(leadId: string, note?: string) {
  await touchLeadAndMaybeContacted(leadId, 'call', note ?? 'Called lead')
}

export async function logEmail(leadId: string, note?: string) {
  await touchLeadAndMaybeContacted(leadId, 'email', note ?? 'Emailed lead')
}

export async function logSms(leadId: string, note?: string) {
  // usamos contact_attempt para SMS
  await touchLeadAndMaybeContacted(leadId, 'contact_attempt', note ?? 'SMS to lead')
}

export async function logNote(leadId: string, note: string) {
  const { data: u } = await supabase.auth.getUser()
  const uid = u?.user?.id
  if (!uid) throw new Error('Not authenticated')
  const { error } = await supabase.from('activities').insert({
    lead_id: leadId,
    user_id: uid,
    type: 'note',
    content: note || 'Note',
  })
  if (error) throw error
}

/** Admin (o flows especiales) pueden establecer CONTACTED explicitamente si lo necesitas */
export async function markLeadContacted(leadId: string) {
  const { error } = await supabase.from('leads').update({ status: 'CONTACTED' }).eq('id', leadId)
  if (error) throw error
}
