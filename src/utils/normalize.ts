// src/utils/normalize.ts

// Teléfono → solo dígitos
export const normalizePhone = (s?: string | null) =>
  (s || '').replace(/\D/g, '')

// Extrae dominio de un website (sin http/https/www, sin path, query, hash o puerto)
export const extractDomain = (url?: string | null) => {
  if (!url) return ''
  let d = url.toLowerCase().trim()

  // quita protocolo y www
  d = d.replace(/^https?:\/\//, '').replace(/^www\./, '')

  // corta path/query/hash si vienen
  d = d.split('/')[0]         // antes del primer /
  d = d.split('?')[0]         // antes del ?
  d = d.split('#')[0]         // antes del #
  d = d.split(':')[0]         // antes del :puerto

  // quita punto final accidental (p.ej "dominio.com.")
  d = d.replace(/\.$/, '')

  return d || ''
}

// Email normalizado (lowercase + trim)
export const normalizeEmail = (s?: string | null) =>
  (s || '').trim().toLowerCase()
