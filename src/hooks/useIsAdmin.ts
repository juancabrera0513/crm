import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      const { data: u } = await supabase.auth.getUser()
      const uid = u?.user?.id
      if (!uid) { setIsAdmin(false); setLoading(false); return }

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', uid)
        .maybeSingle()      // <- importante, evita 406 si aún no existe

      if (!error && data?.role === 'admin') setIsAdmin(true)
      else setIsAdmin(false)

      setLoading(false)
    }
    run()
  }, [])

  return { isAdmin, loading }
}
