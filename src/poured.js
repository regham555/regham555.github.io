import { useSyncExternalStore } from 'react'

// How much of the ridge has been scrolled into the trail, 0 to 1. It changes on
// every frame, so it lives outside of Home to redraw only the ridge.
let poured = 0
const listeners = new Set()

export function setPoured(value) {
  if (value === poured) return
  poured = value
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const usePoured = () => useSyncExternalStore(subscribe, () => poured)
