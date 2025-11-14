// src/components/ClickToCallButton.tsx
import React, { useState } from 'react'
import { startBridgedCall } from '../lib/comms'
import { supabase } from '../lib/supabaseClient'

type Props = {
  leadId: string
  leadPhone: string
  className?: string
}

export default function ClickToCallButton({ leadId, leadPhone, className = '' }: Props) {
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    try {
      setBusy(true)
      if (!leadPhone) throw new Error('Este lead no tiene teléfono')

      const { data: u } = await supabase.auth.getUser()
      const agentId = u?.user?.id
      if (!agentId) throw new Error('No autenticado')

      const agentPhone = window.prompt('Tu número para recibir la llamada (E.164, ej. +1314XXXXXXX):')
      if (!agentPhone) return

      await startBridgedCall({
        leadId,
        leadPhone,
        agentPhone,
        agentId,
      })
      alert('Llamada iniciada: Twilio te llamará y luego conectará al lead.')
    } catch (e: any) {
      alert(e?.message || 'Error iniciando la llamada')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={busy || !leadPhone}
      className={`rounded-xl px-4 py-2 font-semibold ${busy ? 'opacity-60' : ''} bg-emerald-600 text-white hover:opacity-90 ${className}`}
      title="Click-to-Call (Twilio)"
    >
      {busy ? 'Llamando…' : 'Llamar ahora (Twilio)'}
    </button>
  )
}
