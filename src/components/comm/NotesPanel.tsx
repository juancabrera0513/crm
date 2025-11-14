// src/components/comm/NotesPanel.tsx
import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

type Activity = {
  id: number
  content: string
  type: string
  created_at: string
}

type Props = {
  leadId: string
}

export default function NotesPanel({ leadId }: Props) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [items, setItems] = useState<Activity[]>([])

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('id, content, type, created_at')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false })
        .limit(25)
      if (!error && data) setItems(data as Activity[])
    })()
  }, [leadId])

  const save = async () => {
    try {
      if (!text.trim()) return
      setBusy(true)
      setStatus('')

      const { data: u } = await supabase.auth.getUser()
      const userId = u?.user?.id

      const { error } = await supabase.from('activities').insert({
        lead_id: leadId,
        user_id: userId,
        type: 'note',
        content: text.trim(),
      })

      if (error) {
        if (String(error.message || '').toLowerCase().includes('row-level security')) {
          setStatus(
            'RLS: Your database policies are blocking note creation. Ask admin to allow inserts to "activities" for authenticated users on this lead.'
          )
        } else {
          setStatus(error.message)
        }
        return
      }

      setItems((prev) => [
        { id: Math.random(), content: text.trim(), type: 'note', created_at: new Date().toISOString() } as Activity,
        ...prev,
      ])
      setText('')
      setStatus('Note saved.')
    } catch (e: any) {
      setStatus(e?.message || 'Error saving note')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 p-4">
        <label className="block text-sm font-medium mb-2">Add Note</label>
        <textarea
          className="w-full min-h-[120px] border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Write an internal note…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Notes are stored in the <code>activities</code> table.
          </div>
          <button
            onClick={save}
            disabled={busy || !text.trim()}
            className="rounded-xl px-4 py-2 bg-slate-900 text-white disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save Note'}
          </button>
        </div>
      </div>

      {status && (
        <div
          className={`text-sm rounded-lg p-3 border ${
            status.startsWith('RLS:')
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          {status}
        </div>
      )}

      <div className="rounded-xl border border-slate-200">
        <div className="px-4 py-2 border-b text-sm font-semibold">Recent Notes</div>
        {items.length === 0 ? (
          <div className="p-4 text-sm text-slate-500">No notes yet.</div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {items.map((n) => (
              <li key={n.id} className="p-4">
                <div className="text-xs text-slate-500 mb-1">
                  {new Date(n.created_at).toLocaleString()}
                </div>
                <div className="whitespace-pre-wrap">{n.content}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
