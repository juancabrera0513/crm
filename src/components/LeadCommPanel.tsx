// src/components/LeadCommPanel.tsx
import React, { useState } from 'react'
import CallPanel from './comm/CallPanel'
import SmsPanel from './comm/SmsPanel'
import NotesPanel from './comm/NotesPanel'

type Props = {
  leadId: string
  leadName?: string | null
  leadPhone?: string | null
  leadEmail?: string | null
  className?: string
}

export default function LeadCommPanel({
  leadId,
  leadName,
  leadPhone,
  leadEmail,
  className = '',
}: Props) {
  const [tab, setTab] = useState<'call' | 'sms' | 'notes'>('call')

  const TabButton = ({ id, label }: { id: 'call' | 'sms' | 'notes'; label: string }) => (
    <button
      onClick={() => setTab(id)}
      className={`px-4 py-2 rounded-xl border text-sm font-semibold ${
        tab === id
          ? 'bg-slate-900 text-white border-slate-900'
          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
      }`}
      aria-pressed={tab === id}
    >
      {label}
    </button>
  )

  return (
    <div className={`w-full rounded-2xl border border-slate-200 bg-white ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div className="space-x-2">
          <TabButton id="call" label="Call" />
          <TabButton id="sms" label="SMS" />
          <TabButton id="notes" label="Notes" />
        </div>
        <div className="text-sm text-slate-500">
          {leadName ? <span className="font-semibold text-slate-700">{leadName}</span> : 'Lead'} ·{' '}
          {leadPhone || 'No phone'} · {leadEmail || 'No email'}
        </div>
      </div>

      <div className="p-4">
        {tab === 'call' && <CallPanel leadId={leadId} leadPhone={leadPhone || ''} />}
        {tab === 'sms' && <SmsPanel leadId={leadId} leadPhone={leadPhone || ''} />}
        {tab === 'notes' && <NotesPanel leadId={leadId} />}
      </div>
    </div>
  )
}
