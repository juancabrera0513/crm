import React from 'react'

export default function AgentKPI({
  title,
  value,
  loading,
}: {
  title: string
  value: number
  loading?: boolean
}) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-1 text-3xl font-semibold">
        {loading ? <span className="opacity-50">—</span> : value}
      </div>
    </div>
  )
}
