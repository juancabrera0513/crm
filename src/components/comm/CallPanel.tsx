// src/components/comm/CallPanel.tsx
import React, { useState } from 'react'
import { startCall, startBridgedCall } from '../../lib/comms'
import { supabase } from '../../lib/supabaseClient'

type Props = {
  leadId: string
  leadPhone: string
}

export default function CallPanel({ leadId, leadPhone }: Props) {
  const [busy, setBusy] = useState<null | 'demo' | 'bridge'>(null)
  const [status, setStatus] = useState<string>('')

  const callDemo = async () => {
    try {
      if (!leadPhone) throw new Error('No phone on this lead')
      setBusy('demo')
      const { data: u } = await supabase.auth.getUser()
      await startCall({ to: leadPhone, leadId, agentId: u?.user?.id })
      setStatus('Demo call started. You should receive a call with an automated message.')
    } catch (e: any) {
      setStatus(e?.message || 'Error starting demo call')
    } finally {
      setBusy(null)
    }
  }

  const callBridge = async () => {
    try {
      if (!leadPhone) throw new Error('No phone on this lead')
      const agentPhone = window.prompt('Your phone (E.164, e.g., +1314xxxxxxx):')
      if (!agentPhone) return
      setBusy('bridge')
      const { data: u } = await supabase.auth.getUser()
      await startBridgedCall({
        leadId,
        leadPhone,
        agentPhone,
        agentId: u?.user?.id || '',
      })
      setStatus('Bridge started. Twilio will call you first, then connect the lead.')
    } catch (e: any) {
      setStatus(e?.message || 'Error starting bridged call')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 p-4">
        <div className="text-sm text-slate-600 mb-3">
          Place calls to the lead. Use <span className="font-semibold">Demo</span> for an automated message, or{' '}
          <span className="font-semibold">Bridge</span> to connect you with the lead.
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={callDemo}
            disabled={!leadPhone || busy === 'demo'}
            className="rounded-xl px-4 py-2 bg-slate-900 text-white disabled:opacity-50"
          >
            {busy === 'demo' ? 'Calling…' : 'Call (Demo)'}
          </button>

          <button
            onClick={callBridge}
            disabled={!leadPhone || busy === 'bridge'}
            className="rounded-xl px-4 py-2 bg-emerald-600 text-white disabled:opacity-50"
          >
            {busy === 'bridge' ? 'Connecting…' : 'Call (Bridge)'}
          </button>
        </div>

        {status && (
          <div className="mt-3 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
            {status}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 p-4">
        <div className="text-xs text-slate-500">
          Tips: Bridge calls your phone first. On answer, Twilio fetches a TwiML from your API and dials the lead to connect you both.
        </div>
      </div>
    </div>
  )
}
