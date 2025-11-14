// src/components/LeadCommWidget.tsx
import React from 'react'
import LeadCommPanel from './LeadCommPanel'

type Lead = {
  id: string
  name?: string | null
  phone?: string | null
  email?: string | null
}

type Props = {
  lead: Lead
  className?: string
  title?: string
}

export default function LeadCommWidget({ lead, className = '', title = 'Communications' }: Props) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white ${className}`}>
      <header className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <div className="text-base font-semibold">{title}</div>
        <div className="text-xs text-slate-500">
          {lead.name || 'Lead'} · {lead.phone || 'No phone'} · {lead.email || 'No email'}
        </div>
      </header>

      <div className="p-4">
        <LeadCommPanel
          leadId={lead.id}
          leadName={lead.name}
          leadPhone={lead.phone}
          leadEmail={lead.email}
        />
      </div>
    </section>
  )
}
