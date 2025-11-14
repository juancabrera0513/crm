// src/pages/LeadDetailPage.tsx
import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import LeadCommPanel from '../components/LeadCommPanel'

type Lead = {
  id: string
  name?: string | null
  phone?: string | null
  email?: string | null
}

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 🔧 Conecta esto a tu data real.
    // Por ahora, simulamos que viene de tu store/API:
    const fetchLead = async () => {
      // Ejemplo mínimo (reemplaza por tu fetch real a Supabase / API)
      setLead({
        id: id || '',
        name: 'Jane Smith',
        phone: '+13145551234',
        email: 'jane@example.com',
      })
      setLoading(false)
    }
    fetchLead()
  }, [id])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-4">
        <div className="text-slate-500">Loading lead…</div>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="max-w-5xl mx-auto p-4">
        <div className="mb-4">
          <Link to="/" className="text-sm text-slate-600 hover:underline">&larr; Back</Link>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-800 p-4">
          Lead not found.
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <div className="mb-2">
        <Link to="/" className="text-sm text-slate-600 hover:underline">&larr; Back</Link>
      </div>

      <header className="rounded-2xl border border-slate-200 p-4 bg-white">
        <div className="text-2xl font-bold">{lead.name || 'Lead'}</div>
        <div className="text-slate-600 mt-1 text-sm">
          {lead.phone || 'No phone'} · {lead.email || 'No email'}
        </div>
      </header>

      <LeadCommPanel
        leadId={lead.id}
        leadName={lead.name}
        leadPhone={lead.phone}
        leadEmail={lead.email}
        className="mt-2"
      />
    </div>
  )
}
