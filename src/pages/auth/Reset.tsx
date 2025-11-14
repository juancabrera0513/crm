import React, { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Link } from 'react-router-dom'

export default function Reset() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/login`
    })
    setLoading(false)
    if (error) return alert(error.message)
    setSent(true)
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50">
      <form onSubmit={onSubmit} className="w-full max-w-sm p-6 bg-white rounded-2xl shadow space-y-4">
        <h1 className="text-xl font-semibold">Restablecer contraseña</h1>
        {sent ? (
          <p className="text-sm text-gray-700">Revisa tu correo para el enlace de recuperación.</p>
        ) : (
          <>
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Email"
              type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
            <button className="w-full py-2 rounded-lg bg-emerald-600 text-white disabled:opacity-50" disabled={loading}>
              {loading ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </>
        )}
        <div className="text-sm">
          Volver a <Link className="text-blue-600 underline" to="/login">Login</Link>
        </div>
      </form>
    </div>
  )
}
