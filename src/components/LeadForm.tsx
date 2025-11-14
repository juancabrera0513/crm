import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { Lead } from '../types'
import useDebounce from '../hooks/useDebounce'
import Alert from './Alert'
import StatusChip from './StatusChip'
import { normalizePhone, extractDomain, normalizeEmail } from '@/utils/normalize'

type MatchRow = {
  id: number
  name: string
  website: string | null
  status: string
  owner_name: string | null
}

export default function LeadForm({ onCreated }: { onCreated?: (lead?: Lead) => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [industry, setIndustry] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'info' | 'success' | 'warning' | 'error'; title?: string; msg?: string } | null>(null)

  // Sugerencias “live”
  const probe = useDebounce((name || phone || website).trim(), 300)
  const [matches, setMatches] = useState<MatchRow[]>([])

  useEffect(() => {
    ;(async () => {
      if (!probe) { setMatches([]); return }
      const { data } = await supabase.rpc('search_leads_for_dedup', { q: probe, limit_count: 8 })
      setMatches((data || []) as MatchRow[])
    })()
  }, [probe])

  const dupHard = useMemo(() => {
    const last4 = normalizePhone(phone).slice(-4)
    const dom   = extractDomain(website)
    if (!matches.length) return null
    return matches.find(m => {
      const mDom = extractDomain(m.website || '')
      const phoneClash  = !!last4
      const domainClash = !!dom && !!mDom && dom === mDom
      return phoneClash || domainClash
    }) || null
  }, [matches, phone, website])

  async function preCheckDuplicates() {
    const phoneNorm = normalizePhone(phone)
    const domain    = extractDomain(website)
    const mail      = normalizeEmail(email)

    const ors: string[] = []
    if (phoneNorm) ors.push(`phone_norm.eq.${phoneNorm}`)
    if (domain)    ors.push(`domain_norm.eq.${domain}`)
    if (mail)      ors.push(`email.eq.${mail}`)

    if (!ors.length) return false
    const { count } = await supabase
      .from('leads')
      .select('id', { head: true, count: 'exact' })
      .or(ors.join(','))
    return (count ?? 0) > 0
  }

  const reset = () => {
    setName(''); setPhone(''); setEmail(''); setWebsite(''); setIndustry(''); setAddress('')
    setMatches([]); setNotice(null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setNotice({ kind: 'warning', title: 'Nombre requerido', msg: 'Agrega el nombre del negocio o persona.' })
      return
    }
    if (dupHard) {
      setNotice({
        kind: 'warning',
        title: 'Posible duplicado',
        msg: 'Detectamos coincidencias (teléfono/dominio). Revisa las sugerencias.',
      })
      return
    }

    const exists = await preCheckDuplicates()
    if (exists) {
      setNotice({ kind: 'warning', title: 'Posible duplicado', msg: 'Teléfono, web o email ya existen en otro lead.' })
      return
    }

    setLoading(true)
    const { data, error } = await supabase
      .from('leads')
      .insert({
        name: name.trim(),
        phone: phone.trim() || null,
        email: normalizeEmail(email) || null,
        website: website.trim() || null,
        industry: industry.trim() || null,
        address: address.trim() || null,
        status: 'NEW',
        source: 'manual',
      })
      .select()
      .single()
    setLoading(false)

    if (error) {
      if ((error as any).code === '23505') {
        let hint = 'Ya existe un lead con el mismo dato único.'
        const msg = (error.message || '').toLowerCase()
        if (msg.includes('phone_norm'))  hint = 'Ya existe un lead con ese teléfono.'
        if (msg.includes('domain_norm')) hint = 'Ya existe un lead con ese website/dominio.'
        if (msg.includes('email'))       hint = 'Ya existe un lead con ese email.'
        setNotice({ kind: 'warning', title: 'Duplicado detectado', msg: hint })
        return
      }
      setNotice({ kind: 'error', title: 'No se pudo crear', msg: error.message })
      return
    }

    const me = await supabase.auth.getUser()
    await supabase.from('activities').insert({
      lead_id: data!.id,
      user_id: me.data.user?.id ?? null,
      type: 'NOTE',
      note: 'Created manually',
    })

    setNotice({ kind: 'success', title: 'Lead creado' })
    onCreated?.(data as Lead)
    reset()
  }

  return (
    <div className="space-y-3">
      {notice && (
        <Alert kind={notice.kind} title={notice.title} onClose={() => setNotice(null)}>
          {notice.msg}
        </Alert>
      )}

      {!!matches.length && (
        <div className="rounded border border-amber-200 bg-amber-50 p-3">
          <div className="font-medium text-amber-900 mb-2">Posibles duplicados</div>
          <ul className="space-y-1 max-h-44 overflow-auto">
            {matches.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                <div className="truncate">
                  <span className="font-medium">{m.name}</span>
                  <span className="text-slate-500"> — {m.website || '—'}</span>
                  {m.owner_name && <span className="text-slate-400"> · {m.owner_name}</span>}
                </div>
                {/* @ts-ignore */}
                <StatusChip status={m.status as any} />
              </li>
            ))}
          </ul>
          <div className="text-xs text-amber-900 mt-1">Si coincide, solicita transferencia al admin.</div>
        </div>
      )}

      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
        <input className="input" placeholder="Nombre *" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" placeholder="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input sm:col-span-2" placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} />
        <input className="input" placeholder="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
        <input className="input" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />

        <div className="sm:col-span-2 flex gap-2">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Guardando…' : 'Agregar lead'}
          </button>
          <button className="btn btn-ghost" type="button" onClick={reset}>
            Limpiar
          </button>
        </div>
      </form>
    </div>
  )
}
