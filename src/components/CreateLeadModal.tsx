import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import type { Lead } from '@/types'
import Alert from '@/components/Alert'
import { normalizeEmail, normalizePhone, extractDomain } from '@/utils/normalize'

type BaseProps = {
  open: boolean
  /** Opción A: pásame setOpen directamente */
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
  /** Opción B: o pásame un onClose (si no usas setOpen) */
  onClose?: () => void
  /** Notifica al padre cuando se creó el lead. */
  onCreated?: (lead: Lead) => void
}

export default function CreateLeadModal({
  open,
  setOpen,
  onClose,
  onCreated,
}: BaseProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [industry, setIndustry] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'info' | 'success' | 'warning' | 'error'; text: string } | null>(null)

  // UX: si cierras/abres, resetea form
  useEffect(() => {
    if (!open) {
      reset()
      setMsg(null)
    }
  }, [open])

  const close = () => {
    if (setOpen) setOpen(false)
    else onClose?.()
  }

  const reset = () => {
    setName('')
    setPhone('')
    setEmail('')
    setWebsite('')
    setIndustry('')
    setAddress('')
  }

  const canSave = useMemo(() => {
    return name.trim().length > 0 && !loading
  }, [name, loading])

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    try {
      setLoading(true)
      setMsg(null)

      const { data: u } = await supabase.auth.getUser()
      const owner_id = u?.user?.id || null

      const payload = {
        name: name.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
        website: website.trim() || null,
        industry: industry.trim() || null,
        address: address.trim() || null,
        source: 'manual' as const,
        owner_id,
        // opcionales normalizados (si tu BD tiene columnas *_norm / domain_norm)
        phone_norm: normalizePhone(phone) || null,
        email_norm: normalizeEmail(email) || null,
        domain_norm: extractDomain(website || email) || null,
      }

      const { data, error } = await supabase
        .from('leads')
        .insert(payload)
        .select('*')
        .single()

      if (error) {
        // Errores de unicidad -> probable duplicado
        if (String(error.message).toLowerCase().includes('unique')) {
          setMsg({ kind: 'error', text: 'Parece un duplicado. Revisa nombre, teléfono, email o dominio.' })
        } else {
          setMsg({ kind: 'error', text: error.message })
        }
        return
      }

      setMsg({ kind: 'success', text: 'Lead creado' })
      onCreated?.(data as Lead)
      reset()
      close()
    } catch (err: any) {
      setMsg({ kind: 'error', text: err?.message || 'Error creando lead' })
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Nuevo lead (manual)</h3>
          <button className="btn btn-ghost" onClick={close} aria-label="Cerrar">✕</button>
        </div>

        {msg && (
          <Alert kind={msg.kind} onClose={() => setMsg(null)} className="mb-3">
            {msg.text}
          </Alert>
        )}

        <form onSubmit={create} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            className="input"
            placeholder="Nombre *"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="input"
            placeholder="Teléfono"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            className="input"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            placeholder="Website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <input
            className="input"
            placeholder="Industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
          <input
            className="input"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <div className="col-span-1 sm:col-span-2 flex justify-end gap-2 pt-1">
            <button type="button" className="btn btn-ghost" onClick={close} disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!canSave}>
              {loading ? 'Creando…' : 'Crear lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
