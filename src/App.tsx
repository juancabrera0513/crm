// src/App.tsx
import React from 'react'
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'

import AppLayout from './components/AppLayout'
import LeadsPage from './pages/Leads'
import AdminOverview from './pages/AdminOverview'
import AdminLeads from './pages/AdminLeads'
import AgentsPage from './pages/Agents'
import Dashboard from './pages/Dashboard'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Reset from './pages/auth/Reset'

type Role = 'admin' | 'agent' | null

export default function App() {
  return (
    <Routes>
      {/* Público */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset" element={<Reset />} />

      {/* Protegido */}
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        {/* Inicio: redirige por rol */}
        <Route index element={<RoleRedirect />} />

        {/* Dashboard dentro del layout (verás header) */}
        <Route path="dashboard" element={<Dashboard />} />

        {/* Vista agente */}
        <Route path="leads" element={<LeadsPage />} />

        {/* Admin */}
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <Outlet />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="leads" element={<AdminLeads />} />
        </Route>

        <Route
          path="agents"
          element={
            <RequireAdmin>
              <AgentsPage />
            </RequireAdmin>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

/* ----------------- Guards ----------------- */

function RequireAuth({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = React.useState(true)
  const [authed, setAuthed] = React.useState(false)
  const loc = useLocation()

  React.useEffect(() => {
    let unsub: (() => void) | undefined
    ;(async () => {
      const { data } = await supabase.auth.getSession()
      setAuthed(!!data.session?.user)
      setLoading(false)
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_evt, session) => {
        setAuthed(!!session?.user)
      })
      unsub = () => subscription.unsubscribe()
    })()
    return () => { if (unsub) unsub() }
  }, [])

  if (loading) return <FullPageLoading />
  if (!authed) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return <>{children}</>
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = React.useState(true)
  const [isAdmin, setIsAdmin] = React.useState(false)

  React.useEffect(() => {
    ;(async () => {
      const { data: u } = await supabase.auth.getUser()
      const uid = u?.user?.id
      if (!uid) { setLoading(false); return }
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', uid)
        .maybeSingle()
      const role = (error ? null : (data as any)?.role) as Role
      setIsAdmin(role === 'admin')
      setLoading(false)
    })()
  }, [])

  if (loading) return <FullPageLoading />
  if (!isAdmin) return <Navigate to="/leads" replace />
  return <>{children}</>
}

function RoleRedirect() {
  const [loading, setLoading] = React.useState(true)
  const [role, setRole] = React.useState<Role>(null)

  React.useEffect(() => {
    ;(async () => {
      const { data: u } = await supabase.auth.getUser()
      const uid = u?.user?.id
      if (!uid) { setRole('agent'); setLoading(false); return }
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', uid)
        .maybeSingle()
      const r = (error ? 'agent' : (data as any)?.role) as Role
      setRole(r === 'admin' ? 'admin' : 'agent')
      setLoading(false)
    })()
  }, [])

  if (loading) return <FullPageLoading />
  return <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace />
}

/* ----------------- UI helpers ----------------- */

function FullPageLoading() {
  return (
    <div className="min-h-screen grid place-items-center text-gray-600">Loading…</div>
  )
}
