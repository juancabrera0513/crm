import { useState } from 'react'

const ITEMS = [
  'Me presenté y confirmé que es buen momento',
  'Entendí su objetivo principal',
  'Validé presupuesto/tiempo',
  'Acordé siguiente paso (fecha/hora)',
  'Solicité datos de contacto correctos',
]

export default function CallChecklist({ onDone }: { onDone?: (result: { checked: string[] }) => void }) {
  const [set, setSet] = useState<Set<string>>(new Set())

  const toggle = (s: string) => {
    const next = new Set(set)
    next.has(s) ? next.delete(s) : next.add(s)
    setSet(next)
  }

  return (
    <div className="card p-4 space-y-2">
      <div className="font-semibold">Checklist de llamada</div>
      {ITEMS.map((i) => (
        <label key={i} className="flex items-start gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={set.has(i)} onChange={()=>toggle(i)} />
          <span>{i}</span>
        </label>
      ))}
      <div className="pt-2">
        <button className="btn btn-ghost" onClick={()=>onDone?.({ checked: Array.from(set) })}>
          Guardar como nota
        </button>
      </div>
    </div>
  )
}
