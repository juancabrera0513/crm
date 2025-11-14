// src/components/comm/SmsPanel.tsx
import React, { useState } from 'react'
import { sendSms } from '../../lib/comms'
import { supabase } from '../../lib/supabaseClient'

type Props = {
  leadId: string
  leadPhone: string
}

export default function SmsPanel({ leadId, leadPhone }: Props) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  const doSend = async () => {
    try {
      if (!leadPhone) throw new Error('No phone on this lead')
      if (!text.trim()) return
      setBusy(true)
      const { data: u } = await supabase.auth.getUser()
      await sendSms({ to: leadPhone, body: text.trim(), leadId, agentId: u?.user?.id })
      setStatus('SMS sent.')
      setText('')
    } catch (e: any) {
      setStatus(e?.message || 'Error sending SMS')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 p-4">
        <label className="block text-sm font-medium mb-2">Message</label>
        <textarea
          className="w-full min-h-[120px] border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Type your message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-slate-500">Sending from your Twilio number.</div>
          <button
            onClick={doSend}
            disabled={busy || !text.trim() || !leadPhone}
            className="rounded-xl px-4 py-2 bg-emerald-600 text-white disabled:opacity-50"
          >
            {busy ? 'Sending…' : 'Send SMS'}
          </button>
        </div>
      </div>
      {status && <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">{status}</div>}
    </div>
  )
}
    