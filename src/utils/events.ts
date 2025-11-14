const EVT = 'leads:changed'

export function emitLeadsChanged() {
  window.dispatchEvent(new Event(EVT))
}

export function onLeadsChanged(handler: () => void) {
  window.addEventListener(EVT, handler)
  return () => window.removeEventListener(EVT, handler)
}
