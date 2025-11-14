// src/components/LeadQuickActions.tsx
import React, { useEffect, useMemo, useState } from "react";
import { startCall, sendSms } from "../lib/comms";
import { supabase } from "../lib/supabaseClient";
import Modal from "./ui/Modal";
import SmsTemplates from "./comm/SmsTemplates";

type Size = "sm" | "md";

type Props = {
  leadId: string;
  phone?: string | null;
  email?: string | null;
  name?: string | null;
  onDone?: () => void;
  className?: string;
  size?: Size; // ⟵ nuevo
};

const DEFAULT_COUNTRY = "US";
function onlyDigits(s: string) { return s.replace(/\D+/g, ""); }
function normalizePhone(input?: string | null, country = DEFAULT_COUNTRY): string | null {
  if (!input) return null;
  const raw = input.trim();
  if (/^\+\d{8,15}$/.test(raw)) return raw;
  const d = onlyDigits(raw);
  if (country === "US") {
    if (d.length === 10) return `+1${d}`;
    if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  }
  if (d.length >= 8 && d.length <= 15) return `+${d}`;
  return null;
}
function segInfo(body: string) {
  const len = body.length;
  if (len <= 160) return { seg: 1, remaining: 160 - len };
  const seg = Math.ceil(len / 153);
  return { seg, remaining: seg * 153 - len };
}

export default function LeadQuickActions({
  leadId, phone, email, name, onDone, className = "", size = "sm",
}: Props) {
  const [agentId, setAgentId] = useState<string | null>(null);
  const [callBusy, setCallBusy] = useState(false);
  const [callMsg, setCallMsg] = useState("");
  const [smsOpen, setSmsOpen] = useState(false);
  const [smsBody, setSmsBody] = useState("");
  const [smsBusy, setSmsBusy] = useState(false);
  const [smsMsg, setSmsMsg] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteMsg, setNoteMsg] = useState("");

  useEffect(() => { supabase.auth.getUser().then(({ data }) => setAgentId(data?.user?.id ?? null)); }, []);

  const leadPhone = useMemo(() => normalizePhone(phone ?? null), [phone]);
  const canAct = !!leadPhone;

  const templatesEN = [
    `Hi ${name || "there"}, this is the Domi Websites team. Is now a good time to talk?`,
    `Hi ${name || "there"}, following up on your website request — I can share options and pricing if you're available.`,
    `Hello ${name || "there"}, would you prefer a quick call today or tomorrow?`,
  ];
  const templatesES = [
    `¡Hola ${name || ""}! Soy del equipo de Domi Websites. ¿Ahora es buen momento para hablar?`,
    `¡Hola ${name || ""}! Doy seguimiento a tu solicitud de página web. ¿Te comparto opciones y precios?`,
    `¡Hola ${name || ""}! ¿Prefieres una llamada hoy o mañana?`,
  ];
  const seg = segInfo(smsBody);

  const btnBase =
    size === "sm"
      ? "w-full px-3 py-2 rounded-xl text-sm"
      : "w-full px-4 py-3 rounded-2xl text-[15px]";
  const btnCall = `${btnBase} text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50`;
  const btnSms = `${btnBase} text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50`;
  const btnNote = `${btnBase} text-slate-700 bg-slate-100 hover:bg-slate-200 border`;

  const handleCall = async () => {
    if (!leadPhone) { setCallMsg("Invalid phone."); return; }
    try {
      setCallBusy(true);
      setCallMsg("Starting call…");
      await startCall({ to: leadPhone, leadId, agentId: agentId || undefined });
      setCallMsg("Call requested.");
      onDone?.();
    } catch (e: any) {
      setCallMsg(e?.message || "Error starting call");
    } finally { setCallBusy(false); }
  };

  const handleSendSms = async () => {
    if (!leadPhone) { setSmsMsg("Invalid phone."); return; }
    if (!smsBody.trim()) return;
    try {
      setSmsBusy(true);
      setSmsMsg("Sending…");
      await sendSms({ to: leadPhone, body: smsBody.trim(), leadId, agentId: agentId || undefined });
      setSmsMsg("SMS sent.");
      setSmsBody("");
      setSmsOpen(false);
      onDone?.();
    } catch (e: any) {
      setSmsMsg(e?.message || "Error sending SMS");
    } finally { setSmsBusy(false); }
  };

  const saveNote = async () => {
    const text = noteText.trim();
    if (!text) return;
    try {
      setNoteBusy(true); setNoteMsg("Saving…");
      const { error } = await supabase.from("activities").insert({
        lead_id: leadId, user_id: agentId, type: "note", content: text,
      });
      if (error) throw error;
      setNoteText(""); setNoteOpen(false); setNoteMsg("");
      onDone?.();
    } catch (e: any) {
      setNoteMsg(e?.message || "Error");
    } finally { setNoteBusy(false); }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <button onClick={handleCall} disabled={!canAct || callBusy} className={btnCall}>
        {callBusy ? "Calling…" : "Call"}
      </button>
      <button onClick={() => { setSmsOpen(true); setSmsMsg(""); }} disabled={!canAct} className={btnSms}>
        SMS
      </button>
      <button onClick={() => { setNoteOpen(true); setNoteMsg(""); }} className={btnNote}>
        Note
      </button>

      {callMsg && <div className="text-[11px] text-slate-600">{callMsg}</div>}

      {/* SMS Modal */}
      <Modal open={smsOpen} onClose={() => setSmsOpen(false)} title="Send SMS" size="xl">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-4">
          <div className="min-w-0">
            <div className="text-sm text-slate-600 mb-2">To: <b>{leadPhone || "No phone"}</b></div>
            <textarea
              className="w-full min-h-[180px] border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Type your message…"
              value={smsBody}
              onChange={(e) => setSmsBody(e.target.value)}
            />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">Segments: <b>{seg.seg}</b> • Remaining: {seg.remaining}</span>
              <div className="space-x-2">
                <button onClick={() => setSmsOpen(false)} className="px-3 py-2 rounded-lg border" disabled={smsBusy}>Cancel</button>
                <button onClick={handleSendSms} disabled={smsBusy || !smsBody.trim() || !leadPhone} className="px-3 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50">
                  {smsBusy ? "Sending…" : "Send"}
                </button>
              </div>
            </div>
            {smsMsg && <div className="mt-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2">{smsMsg}</div>}
          </div>
          <SmsTemplates en={templatesEN} es={templatesES} onSelect={(t) => setSmsBody(t)} />
        </div>
      </Modal>

      {/* Note Modal */}
      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Add Note" size="md">
        <textarea
          className="w-full min-h-[160px] border rounded-xl p-3 outline-none focus:ring-2 focus:ring-slate-500"
          placeholder="Write an internal note…"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
        />
        <div className="mt-3 flex items-center justify-end gap-2">
          <button onClick={() => setNoteOpen(false)} className="px-3 py-2 rounded-lg border" disabled={noteBusy}>Cancel</button>
          <button onClick={saveNote} disabled={noteBusy || !noteText.trim()} className="px-3 py-2 rounded-lg bg-slate-900 text-white disabled:opacity-50">
            {noteBusy ? "Saving…" : "Save Note"}
          </button>
        </div>
        {noteMsg && <div className="mt-2 text-xs text-slate-700">{noteMsg}</div>}
      </Modal>
    </div>
  );
}
