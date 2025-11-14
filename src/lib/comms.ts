// src/lib/comms.ts
import { supabase } from './supabaseClient'

async function authHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

export async function startCall(payload: {
  to: string
  leadId?: string
  agentId?: string
}) {
  const r = await fetch('/api/call/start', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  })
  if (!r.ok) throw new Error(`Call error: ${await r.text()}`)
  return r.json()
}

export async function sendSms(payload: {
  to: string
  body: string
  leadId?: string
  agentId?: string
}) {
  const r = await fetch('/api/sms/send', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  })
  if (!r.ok) throw new Error(`SMS error: ${await r.text()}`)
  return r.json()
}

export async function startBridgedCall(payload: {
  leadId: string
  leadPhone: string
  agentPhone: string
  agentId: string
}) {
  const r = await fetch('/api/call/bridge', {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  })
  if (!r.ok) throw new Error(`Call bridge error: ${await r.text()}`)
  return r.json()
}
