import React, { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { name } }
    })
    setLoading(false)
    if (error) return alert(error.message)
    if (!data.user) {
      alert('Revisa tu correo para confirmar la cuenta.')
      return
    }
    nav('/', { replace: true })
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50">
      <form onSubmit={onSubmit} className="w-full max-w-sm p-6 bg-white rounded-2xl shadow space-y-4">
        <h1 className="text-xl font-semibold">Crear cuenta</h1>
        <input className="w-full border rounded-lg px-3 py-2" placeholder="Nombre"
          value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full border rounded-lg px-3 py-2" placeholder="Email"
          type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="w-full border rounded-lg px-3 py-2" placeholder="Contraseña"
          type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="w-full py-2 rounded-lg bg-emerald-600 text-white disabled:opacity-50" disabled={loading}>
          {loading ? 'Creando…' : 'Registrarme'}
        </button>
        <div className="text-sm">
          ¿Ya tienes cuenta? <Link className="text-blue-600 underline" to="/login">Entrar</Link>
        </div>
      </form>
    </div>
  )
}
