export type LeadInput = { email?: string | null; phone?: string | null }

export function normalizePhone(p?: string | null) {
  if (!p) return ''
  return p.replace(/[^\d+]/g, '')
}

export function findDuplicates(rows: LeadInput[]) {
  const byEmail = new Map<string, number[]>()
  const byPhone = new Map<string, number[]>()

  rows.forEach((r, i) => {
    const e = (r.email || '').trim().toLowerCase()
    const ph = normalizePhone(r.phone)
    if (e) byEmail.set(e, [...(byEmail.get(e) || []), i])
    if (ph) byPhone.set(ph, [...(byPhone.get(ph) || []), i])
  })

  const dupIdx = new Set<number>()
  for (const arr of [...byEmail.values(), ...byPhone.values()]) {
    if (arr.length > 1) arr.forEach((i) => dupIdx.add(i))
  }
  return Array.from(dupIdx).sort((a, b) => a - b)
}
