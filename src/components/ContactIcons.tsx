import React from 'react'

export type ContactFlags = {
  call?: boolean
  email?: boolean
  sms?: boolean
  social?: boolean
  form?: boolean
}

export default function ContactIcons({ flags }: { flags: ContactFlags }) {
  const off = 'opacity-30'
  return (
    <div className="flex items-center gap-2">
      <span title="Llamada" className={flags.call ? '' : off}>☎️</span>
      <span title="Email" className={flags.email ? '' : off}>✉️</span>
      <span title="SMS/WhatsApp" className={flags.sms ? '' : off}>💬</span>
      <span title="Contact form" className={flags.form ? '' : off}>📝</span>
      <span title="Redes sociales" className={flags.social ? '' : off}>📱</span>
    </div>
  )
}
