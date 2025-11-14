// trial-comms-api/index.js
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import twilio from 'twilio'
import fetch from 'node-fetch'
import { createClient } from '@supabase/supabase-js'

/* =========================
   ENV & CLIENTS
   ========================= */
const must = [
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'TWILIO_CALLER_ID',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE',
]
for (const k of must) {
  if (!process.env[k]) {
    console.error(`Missing env ${k}`)
    process.exit(1)
  }
}

const PORT = process.env.PORT || 4000
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
const { twiml: { VoiceResponse } } = twilio
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE)

/* =========================
   HELPERS
   ========================= */
async function logAndTouchLead({ leadId = null, userId = null, type = 'note', content = '' }) {
  try {
    if (leadId) {
      await supabase.from('activities').insert({
        lead_id: leadId,
        user_id: userId,
        type,
        content,
      })
      await supabase.from('leads').update({ updated_at: new Date().toISOString() }).eq('id', leadId)
    } else {
      await supabase.from('activities').insert({
        lead_id: null,
        user_id: userId,
        type,
        content,
      })
    }
  } catch (e) {
    console.error('logAndTouchLead error:', e?.message || e)
  }
}

/* =========================
   SALUD
   ========================= */
app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'trial-comms-api', time: new Date().toISOString() })
})

/* =========================
   SMS OUTBOUND
   body: { to, body, leadId?, agentId? }
   ========================= */
app.post('/api/sms/send', async (req, res) => {
  try {
    const { to, body, leadId, agentId } = req.body || {}
    if (!to || !body) return res.status(400).json({ ok: false, error: 'to y body requeridos' })

    const msg = await client.messages.create({
      to,
      body,
      from: process.env.TWILIO_CALLER_ID,
      statusCallback: `${PUBLIC_BASE_URL}/api/sms/status`,
    })

    await logAndTouchLead({
      leadId: leadId ?? null,
      userId: agentId ?? null,
      type: 'sms',
      content: `SMS → ${to}. SID: ${msg.sid} | "${String(body).slice(0, 160)}"`,
    })

    res.json({ ok: true, sid: msg.sid })
  } catch (err) {
    console.error('/api/sms/send error', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

/* (Opcional) status de SMS para tracking */
app.post('/api/sms/status', async (req, res) => {
  try {
    const { MessageSid, MessageStatus, To, From, ErrorCode } = req.body || {}
    await logAndTouchLead({
      type: 'sms_status',
      content: `SMS Status ${MessageSid} => ${MessageStatus} From:${From} To:${To} Err:${ErrorCode || 'none'}`,
    })
  } catch (e) {
    console.error('sms/status err', e)
  } finally {
    res.status(204).end()
  }
})

/* =========================
   DEMO CALL (<Say/> simple)
   body: { to, leadId?, agentId? }
   ========================= */
app.post('/api/call/start', async (req, res) => {
  try {
    const { to, leadId, agentId } = req.body || {}
    if (!to) return res.status(400).json({ ok: false, error: 'to requerido' })

    const call = await client.calls.create({
      to,
      from: process.env.TWILIO_CALLER_ID,
      twiml: `<Response><Say voice="alice" language="es-MX">Esta es una llamada de prueba del CRM.</Say></Response>`,
      statusCallback: `${PUBLIC_BASE_URL}/api/voice/status`,
      statusCallbackEvent: ['initiated','ringing','answered','completed'],
      statusCallbackMethod: 'POST',
    })

    await logAndTouchLead({
      leadId: leadId ?? null,
      userId: agentId ?? null,
      type: 'call',
      content: `Demo call → ${to}. Call SID: ${call.sid}`,
    })

    res.json({ ok: true, callSid: call.sid })
  } catch (err) {
    console.error('/api/call/start error', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

/* =========================
   CLICK-TO-CALL (2 patas: agente -> lead)
   body: { leadId, leadPhone, agentPhone, agentId }
   ========================= */
app.post('/api/call/bridge', async (req, res) => {
  try {
    const { leadId, leadPhone, agentPhone, agentId } = req.body || {}
    if (!leadPhone || !agentPhone) {
      return res.status(400).json({ ok: false, error: 'leadPhone y agentPhone requeridos' })
    }

    const call = await client.calls.create({
      to: agentPhone, // llama primero al AGENTE
      from: process.env.TWILIO_CALLER_ID,
      url: `${PUBLIC_BASE_URL}/twiml/bridge?to=${encodeURIComponent(leadPhone)}`,
      statusCallback: `${PUBLIC_BASE_URL}/api/voice/status`,
      statusCallbackEvent: ['initiated','ringing','answered','completed'],
      statusCallbackMethod: 'POST',
      record: true, // opcional
    })

    await logAndTouchLead({
      leadId: leadId ?? null,
      userId: agentId ?? null,
      type: 'call',
      content: `Bridge: agente ${agentPhone} → lead ${leadPhone}. Call SID: ${call.sid}`,
    })

    res.json({ ok: true, callSid: call.sid })
  } catch (err) {
    console.error('/api/call/bridge error', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

/* TwiML: al contestar el agente, marca al lead y los conecta */
app.get('/twiml/bridge', (req, res) => {
  const to = req.query.to
  if (!to) return res.status(400).send('Missing "to"')

  const vr = new VoiceResponse()
  vr.say({ voice: 'alice', language: 'es-MX' }, 'Conectando con el prospecto, por favor espera.')
  const dial = vr.dial({ callerId: process.env.TWILIO_CALLER_ID, record: 'record-from-answer' })
  dial.number(to)

  res.type('text/xml').send(vr.toString())
})

/* Status de llamadas (KPIs básicos) */
app.post('/api/voice/status', async (req, res) => {
  try {
    const { CallSid, CallStatus, To, From, CallDuration } = req.body || {}
    await logAndTouchLead({
      type: 'call_status',
      content: `Voice status: ${CallSid} ${CallStatus} From:${From} To:${To} Dur:${CallDuration || 0}s`,
    })
  } catch (e) {
    console.error('voice/status err', e)
  } finally {
    res.status(204).end()
  }
})

/* =========================
   SERVER
   ========================= */
app.listen(PORT, () => {
  console.log(`Comms API on :${PORT}`)
  console.log(`PUBLIC_BASE_URL = ${PUBLIC_BASE_URL}`)
})
