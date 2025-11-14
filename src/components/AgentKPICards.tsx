import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import AgentKPI from './AgentKPI'
import { onLeadsChanged } from '@/utils/events'

type Props = {
  /** Si lo pasas, muestra KPIs de ese agente (vista admin).
   *  Si no lo pasas, usa el usuario logueado (vista agente). */
  ownerId?: string
}

type KPIs = {
  total: number
  pending: number
  contacted: number
  appt: number
  shows: number
  stale48h: number
}

const initial: KPIs = { total: 0, pending: 0, contacted: 0, appt: 0, shows: 0, stale48h: 0 }

export default function AgentKPICards({ ownerId }: Props) {
  const [owner, setOwner] = useState<string | null>(ownerId ?? null)
  const [kpi, setKpi] = useState<KPIs>(initial)
  const [loading, setLoading] = useState(true)

  // Resolver owner si no viene por props (modo agente)
  useEffect(() => {
    let alive = true
    const resolve = async () => {
      if (ownerId) return
      const { data } = await supabase.auth.getUser()
      if (!alive) return
      setOwner(data.user?.id ?? null)
    }
    resolve()
    return () => {
      alive = false
    }
  }, [ownerId])

  const fetchKPIs = async (owner_id: string) => {
    setLoading(true)

    // total
    const { count: total } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', owner_id)

    // pending
    const { count: pending } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', owner_id)
      .eq('status', 'PENDING')

    // contacted
    const { count: contacted } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', owner_id)
      .eq('status', 'CONTACTED')

    // appt set
    const { count: appt } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', owner_id)
      .eq('status', 'APPOINTMENT_SET')

    // shows
    const { count: shows } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', owner_id)
      .eq('status', 'SHOW')

    // stale 48h (last_contacted_at null o < now-48h)
    const fortyEightAgoIso = new Date(Date.now() - 48 * 3600 * 1000).toISOString()
    const { count: stale48h } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', owner_id)
      .or(`last_contacted_at.is.null,last_contacted_at.lt.${fortyEightAgoIso}`)

    setKpi({
      total: total ?? 0,
      pending: pending ?? 0,
      contacted: contacted ?? 0,
      appt: appt ?? 0,
      shows: shows ?? 0,
      stale48h: stale48h ?? 0,
    })
    setLoading(false)
  }

  // Carga inicial
  useEffect(() => {
    if (!owner) return
    fetchKPIs(owner)
  }, [owner])

  // Realtime supabase: refrescar cuando cambien leads del owner
  useEffect(() => {
    if (!owner) return
    const ch = supabase
      .channel(`kpis-leads-${owner}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'leads', filter: `owner_id=eq.${owner}` },
        () => fetchKPIs(owner)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
    }
  }, [owner])

  // Event bus local (cuando tú cambias estado/creas lead)
  useEffect(() => {
    if (!owner) return
    const off = onLeadsChanged(() => fetchKPIs(owner))
    return off
  }, [owner])

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <AgentKPI title="Mis leads" value={kpi.total} loading={loading} />
      <AgentKPI title="Pending" value={kpi.pending} loading={loading} />
      <AgentKPI title="Contacted" value={kpi.contacted} loading={loading} />
      <AgentKPI title="Appt. set" value={kpi.appt} loading={loading} />
      <AgentKPI title="Shows" value={kpi.shows} loading={loading} />
      <AgentKPI title="Para retomar (48h+)" value={kpi.stale48h} loading={loading} />
    </div>
  )
}
