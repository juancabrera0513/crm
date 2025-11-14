import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'

type Props = { children: React.ReactNode }

export function AuthGate({ children }: Props) {
  // undefined = cargando; null = no hay sesión; object = sesión lista
  const [session, setSession] = useState<null | any | undefined>(undefined)
  const loc = useLocation()

  useEffect(() => {
    let mounted = true

    // 1) Carga inmediata de la sesión
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return
      setSession(data?.session ?? null)

      // Upsert del profile en background (no bloquea la UI)
      if (data?.session) {
        ensureProfile(data.session).catch(() => {
          /* lo ignoramos, no bloqueamos */
        })
      }
    })

    // 2) Suscripción a cambios (login/logout/refresh)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return
      setSession(newSession ?? null)
      if (newSession) {
        ensureProfile(newSession).catch(() => {})
      }
    })

    return () => {
      mounted = false
      sub?.subscription?.unsubscribe()
    }
  }, [])

  if (session === undefined) {
    return (
      <div className="fixed inset-0 grid place-items-center bg-white/60">
        <div className="rounded-xl border bg-white px-4 py-3 text-slate-600 shadow">
          Verificando sesión…
        </div>
      </div>
    )
  }

  if (!session) {
    // si no hay sesión, a /login
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  }

  return <>{children}</>
}

async function ensureProfile(session: any) {
  const user = session.user
  if (!user) return

  // intenta leer profile
  const { data: exists, error: readErr } = await supabase
    .from('profiles')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (readErr) {
    // No bloquees UI por esto; log opcional
    console.warn('profiles read error', readErr)
    return
  }

  // si no existe, créalo. Usa "onConflict" correctamente
  if (!exists) {
    const payload = {
      user_id: user.id,
      full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Sin nombre',
      role: 'agent',
    }

    const { error: upErr } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .maybeSingle()

    if (upErr) {
      console.warn('profiles upsert error', upErr)
    }
  }
}
