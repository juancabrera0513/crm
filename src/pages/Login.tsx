import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Alert from '../components/Alert'

type Notice =
  | { kind: 'info' | 'success' | 'warning' | 'error'; title?: string; msg?: string; action?: React.ReactNode }
  | null

export default function Login() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const [sp] = useSearchParams()
  const nav = useNavigate()

  useEffect(() => {
    if (sp.get('logout')) supabase.auth.signOut()
  }, [])

  // boolean puro para disabled/estilos
  const pwdMismatch = useMemo(
    () => mode === 'signup' && !!password && !!password2 && password !== password2,
    [mode, password, password2]
  )

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotice(null)
    const e2 = email.trim()
    const p2 = password
    if (!e2 || !p2) {
      setNotice({ kind: 'warning', title: 'Campos incompletos', msg: 'Ingresa email y contraseña.' })
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: e2, password: p2 })
    setLoading(false)
    if (error) {
      setNotice({
        kind: 'error',
        title: 'No pudimos iniciar sesión',
        msg: error.message,
        action: (
          <button className="underline" onClick={() => handleForgotPassword(e2)}>
            ¿Olvidaste tu contraseña?
          </button>
        ),
      })
      return
    }
    nav('/app', { replace: true })
  }

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotice(null)

    const n2 = fullName.trim()
    const e2 = email.trim()
    const p1 = password
    const p2 = password2

    if (!n2) return setNotice({ kind: 'warning', title: 'Falta el nombre', msg: 'Ingresa el nombre del agente.' })
    if (!e2 || !p1 || !p2) return setNotice({ kind: 'warning', title: 'Campos incompletos', msg: 'Ingresa email y contraseña.' })
    if (p1.length < 6) return setNotice({ kind: 'warning', title: 'Contraseña muy corta', msg: 'Debe tener al menos 6 caracteres.' })
    if (p1 !== p2) return setNotice({ kind: 'warning', title: 'Las contraseñas no coinciden' })

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email: e2,
      password: p1,
      options: {
        data: { full_name: n2 },
        emailRedirectTo: `${window.location.origin}/app`,
      },
    })
    setLoading(false)

    if (error) {
      setNotice({ kind: 'error', title: 'No pudimos crear la cuenta', msg: error.message })
      return
    }

    // Si el usuario ya existía confirmado, Supabase devuelve user con identities = []
    const identities = data.user?.identities ?? null
    const alreadyRegistered = Array.isArray(identities) && identities.length === 0

    if (alreadyRegistered) {
      setMode('signin')
      setNotice({
        kind: 'error',
        title: 'Ese correo ya tiene cuenta',
        msg: 'Puedes cambiar tu contraseña para ingresar.',
        action: (
          <button className="underline" onClick={() => handleForgotPassword(e2)}>
            Cambiar contraseña
          </button>
        ),
      })
      return
    }

    // Con confirmación de email ON, no hay session y Supabase envía (o reenvía) el correo
    if (!data.session) {
      setNotice({
        kind: 'success',
        title: 'Confirma tu correo',
        msg: 'Te enviamos un email de confirmación. Abre el enlace y luego inicia sesión.',
      })
      setMode('signin')
      return
    }

    // Si no requieres confirmación, entra directo
    nav('/app', { replace: true })
  }

  const handleForgotPassword = async (emailArg?: string) => {
    const e2 = (emailArg ?? email).trim()
    if (!e2) {
      setNotice({ kind: 'warning', title: 'Ingresa tu email', msg: 'Escribe el email de tu cuenta para enviarte el enlace.' })
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(e2, {
      redirectTo: `${window.location.origin}/reset`,
    })
    setLoading(false)
    if (error) {
      setNotice({ kind: 'error', title: 'No pudimos enviar el correo', msg: error.message })
      return
    }
    setNotice({ kind: 'success', title: 'Revisa tu correo', msg: 'Te enviamos un enlace para restablecer tu contraseña.' })
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="card p-6 w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold text-center">Ingresar a Domi CRM</h1>

        {notice && (
          <Alert kind={notice.kind} title={notice.title} onClose={() => setNotice(null)}>
            {notice.msg} {notice.action && <div className="mt-1">{notice.action}</div>}
          </Alert>
        )}

        <div className="flex gap-2">
          <button
            className={`btn flex-1 ${mode === 'signin' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setMode('signin')}
          >
            Iniciar sesión
          </button>
          <button
            className={`btn flex-1 ${mode === 'signup' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setMode('signup')}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={mode === 'signin' ? signIn : signUp} className="space-y-3">
          {mode === 'signup' && (
            <input
              className="input"
              placeholder="Nombre (agente)"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
            />
          )}

          <input
            className="input"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          <input
            className="input"
            placeholder={mode === 'signin' ? 'Contraseña' : 'Contraseña (mín. 6)'}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          />

          {mode === 'signup' && (
            <>
              <input
                className={`input ${pwdMismatch ? 'ring-2 ring-rose-400' : ''}`}
                placeholder="Repite la contraseña"
                type="password"
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                autoComplete="new-password"
              />
              {pwdMismatch && <div className="text-xs text-rose-600 -mt-2">Las contraseñas no coinciden.</div>}
            </>
          )}

          {mode === 'signin' && (
            <div className="text-right">
              <button
                className="text-sm underline opacity-80 hover:opacity-100"
                type="button"
                onClick={() => handleForgotPassword()}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}

          <button
            className="btn btn-primary w-full"
            type="submit"
            disabled={loading || (mode === 'signup' && pwdMismatch)}
          >
            {loading
              ? mode === 'signin'
                ? 'Entrando…'
                : 'Creando…'
              : mode === 'signin'
              ? 'Iniciar sesión'
              : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  )
}
