import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Alert from '../components/Alert'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<{ kind:'success'|'error'|'warning'|'info', title?:string, msg?:string } | null>(null)
  const nav = useNavigate()

  useEffect(() => {
    // Verifica que haya sesión (tras el link de recuperación)
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setNotice({ kind: 'warning', title: 'Enlace inválido o expirado', msg: 'Vuelve a solicitar la recuperación.' })
      }
    })()
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotice(null)

    if (!password || !password2) {
      setNotice({ kind: 'warning', title: 'Completa ambos campos' })
      return
    }
    if (password.length < 6) {
      setNotice({ kind: 'warning', title: 'Contraseña muy corta', msg: 'Debe tener al menos 6 caracteres.' })
      return
    }
    if (password !== password2) {
      setNotice({ kind: 'warning', title: 'Las contraseñas no coinciden' })
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) {
      setNotice({ kind: 'error', title: 'No pudimos actualizar la contraseña', msg: error.message })
      return
    }

    setNotice({ kind: 'success', title: 'Contraseña actualizada', msg: 'Te redirigiremos al panel…' })
    setTimeout(() => nav('/app', { replace: true }), 800)
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="card p-6 w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold text-center">Restablecer contraseña</h1>

        {notice && (
          <Alert kind={notice.kind} title={notice.title} onClose={() => setNotice(null)}>
            {notice.msg}
          </Alert>
        )}

        <form onSubmit={submit} className="space-y-3">
          <input
            className="input"
            placeholder="Nueva contraseña (mín. 6)"
            type="password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <input
            className="input"
            placeholder="Repite la nueva contraseña"
            type="password"
            value={password2}
            onChange={(e)=>setPassword2(e.target.value)}
            autoComplete="new-password"
          />
          <button className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? 'Actualizando…' : 'Guardar nueva contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}

