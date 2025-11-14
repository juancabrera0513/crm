// src/pages/AdminUsers.tsx
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

type AdminUser = {
  user_id: string
  email: string | null
  display_name: string
  role: 'admin' | 'manager' | 'agent'
}

export default function AdminUsers() {
  const [rows, setRows] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true); setError(null)
    const { data, error } = await supabase
      .from('admin_users')              // ← vista nueva
      .select('*')
      .order('display_name', { ascending: true })

    setLoading(false)
    if (error) return setError(error.message)
    setRows((data || []) as AdminUser[])
  }

  useEffect(() => { load() }, [])

  const changeRole = async (user_id: string, role: 'admin'|'manager'|'agent') => {
    const { error } = await supabase
      .from('profiles')
      .upsert({ user_id, role }, { onConflict: 'user_id' })  // asegura fila
    if (error) return alert(error.message)
    load()
  }

  return (
    <section className="rounded-xl border">
      <header className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <h3 className="text-base font-semibold">Usuarios</h3>
        <button className="btn btn-ghost" onClick={load}>Recargar</button>
      </header>

      {loading && <div className="p-3 text-sm text-slate-500">Cargando…</div>}
      {error && <div className="p-3 text-sm text-red-600">Error: {error}</div>}

      {!loading && !error && (
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead className="bg-slate-50 text-left text-sm">
              <tr>
                <th className="px-3 py-2">Usuario</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Rol</th>
                <th className="px-3 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {rows.map((u) => (
                <tr key={u.user_id} className="border-t">
                  <td className="px-3 py-2">{u.display_name}</td>
                  <td className="px-3 py-2 text-slate-600">{u.email || '—'}</td>
                  <td className="px-3 py-2">{u.role}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => changeRole(u.user_id, 'agent')}>agent</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => changeRole(u.user_id, 'manager')}>manager</button>
                      <button className="btn btn-primary btn-sm" onClick={() => changeRole(u.user_id, 'admin')}>admin</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
