import React, { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()
  const next = new URLSearchParams(loc.search).get('next') || '/'

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) return alert(error.message)
    nav(next, { replace: true })
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50">
      <form onSubmit={onSubmit} className="w-full max-w-sm p-6 bg-white rounded-2xl shadow space-y-4">
        <h1 className="text-xl font-semibold">Iniciar sesión</h1>
        <input className="w-full border rounded-lg px-3 py-2" placeholder="Email"
          type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="w-full border rounded-lg px-3 py-2" placeholder="Contraseña"
          type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="w-full py-2 rounded-lg bg-emerald-600 text-white disabled:opacity-50" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
        <div className="flex justify-between text-sm">
          <Link className="text-blue-600 underline" to="/register">Crear cuenta</Link>
          <Link className="text-blue-600 underline" to="/reset">¿Olvidaste tu contraseña?</Link>
        </div>
      </form>
    </div>
  )
}
