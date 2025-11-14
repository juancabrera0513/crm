import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

type Row = {
  id: number
  lead_id: number
  user_id: string
  type: 'CALL' | 'SMS' | 'EMAIL' | 'NOTE'
  note: string | null
  created_at: string
  user_name?: string | null // desde la vista activities_with_user
  user_email?: string | null // usado en fallback join
}

export default function ActivityTimeline({ leadId }: { leadId: number }) {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    const load = async () => {
      setLoading(true)
      setError(null)

      // Intento 1: vista activities_with_user (recomendada)
      const tryView = await supabase
        .from('activities_with_user')
        .select('*')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false })
        .limit(200)

      if (!mounted) return

      if (tryView.error) {
        // Si la vista no existe (404) o hay otro error, hacemos fallback con join
        const tryJoin = await supabase
          .from('activities')
          .select(`
            id,
            lead_id,
            user_id,
            type,
            note,
            created_at,
            profiles:user_id ( full_name )
          `)
          .eq('lead_id', leadId)
          .order('created_at', { ascending: false })
          .limit(200)

        if (tryJoin.error) {
          setError(tryJoin.error.message)
          setRows([])
          setLoading(false)
          return
        }

        const normalized: Row[] = (tryJoin.data || []).map((r: any) => ({
          ...r,
          user_name: r.profiles?.full_name ?? null,
        }))

        setRows(normalized)
        setLoading(false)
        return
      }

      // Vista OK
      setRows((tryView.data as Row[]) ?? [])
      setLoading(false)
    }

    load()
    return () => {
      mounted = false
    }
  }, [leadId])

  if (loading) {
    return <div className="text-sm text-slate-500">Cargando historial…</div>
  }
  if (error) {
    return <div className="text-sm text-red-600">Error: {error}</div>
  }
  if (!rows.length) {
    return <div className="text-sm text-slate-500">Sin actividades.</div>
  }

  return (
    <ul className="space-y-2">
      {rows.map((a) => (
        <li key={a.id} className="rounded-md border p-2">
          <div className="flex items-center justify-between">
            <strong className="text-xs">{a.type}</strong>
            <span className="text-xs text-slate-500">
              {new Date(a.created_at).toLocaleString()}
            </span>
          </div>

          {a.note ? <div className="mt-1 text-sm">{a.note}</div> : null}

          <div className="mt-1 text-xs text-slate-500">
            {a.user_name
              ? `por ${a.user_name}`
              : a.user_email
              ? `por ${a.user_email}`
              : 'por usuario'}
          </div>
        </li>
      ))}
    </ul>
  )
}
