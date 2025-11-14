import React from 'react'
import { supabase } from '../lib/supabaseClient'

type Row = {
  id: string
  type: string
  content: string | null
  created_at: string
}

export default function LeadHistory({
  leadId,
  open,
  onClose,
}: {
  leadId: string
  open: boolean
  onClose: () => void
}) {
  const [rows, setRows] = React.useState<Row[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!open) return
    ;(async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('activities')
        .select('id,type,content,created_at')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false })
      if (!error) setRows((data as any) ?? [])
      setLoading(false)
    })()
  }, [open, leadId])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">Lead History</div>
          <button className="px-3 py-1 rounded border" onClick={onClose}>Close</button>
        </div>

        {loading ? (
          <div className="p-4 text-center">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-4 text-center text-gray-500">No activity yet</div>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-auto">
            {rows.map((r) => (
              <div key={r.id} className="border rounded-lg p-2">
                <div className="text-xs text-gray-500">
                  {new Date(r.created_at).toLocaleString()} — {r.type}
                </div>
                {r.content && <div className="text-sm">{r.content}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
