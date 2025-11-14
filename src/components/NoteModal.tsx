import React from 'react'

export default function NotesModal({
  open,
  onClose,
  onSave,
  busy,
}: {
  open: boolean
  onClose: () => void
  onSave: (text: string) => void | Promise<void>
  busy?: boolean
}) {
  const [text, setText] = React.useState('')

  React.useEffect(() => {
    if (!open) setText('')
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-4 space-y-3">
        <div className="text-lg font-semibold">Add Note</div>
        <textarea
          className="w-full border rounded-lg p-2 min-h-[120px]"
          placeholder="Write a note…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <button className="px-3 py-2 rounded border" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button
            className="px-3 py-2 rounded bg-emerald-600 text-white disabled:opacity-50"
            onClick={() => onSave(text)}
            disabled={busy || !text.trim()}
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
