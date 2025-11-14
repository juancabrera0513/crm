import React, { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { markLeadContacted } from '../lib/kpis'

const ADMIN_STATUSES = ['NEW','PENDING','CONTACTED','APPOINTMENT','SHOW','WON','LOST'] as const
const AGENT_STATUSES = ['NEW','PENDING','CONTACTED','APPOINTMENT'] as const

export default function LeadStatusSelect({
  leadId,
  value,
  isAdmin,
  onChanged,
}: {
  leadId: string
  value?: string | null
  isAdmin: boolean
  onChanged?: () => void | Promise<void>
}) {
  const [current, setCurrent] = useState<string>(value ?? 'NEW')
  const [busy, setBusy] = useState(false)

  const options = isAdmin ? ADMIN_STATUSES : AGENT_STATUSES

  const save = async (next: string) => {
    try {
      setBusy(true)
      setCurrent(next)
      if (next === 'CONTACTED') {
        await markLeadContacted(leadId)
      } else {
        const { error } = await supabase.from('leads').update({ status: next }).eq('id', leadId)
        if (error) throw error
      }
      if (onChanged) await onChanged()
    } catch (e: any) {
      alert(e?.message ?? 'Status update error')
      setCurrent(value ?? 'NEW')
    } finally {
      setBusy(false)
    }
  }

  return (
    <select
      className="border rounded-lg px-2 py-1 text-xs"
      value={current}
      disabled={busy}
      onChange={(e) => save(e.target.value)}
    >
      {options.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
      {/* Agente puede ver estados finales pero NO elegirlos */}
      {!isAdmin && (
        <>
          <option value="SHOW" disabled>SHOW (admin)</option>
          <option value="WON" disabled>WON (admin)</option>
          <option value="LOST" disabled>LOST (admin)</option>
        </>
      )}
    </select>
  )
}
