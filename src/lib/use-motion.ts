'use client'

import { useSyncExternalStore } from 'react'

const KEY = 'lasala_motion'
const EVENT = 'lasala:motion'
const REDUCED = '(prefers-reduced-motion: reduce)'

export function setMotion(on: boolean) {
  localStorage.setItem(KEY, on ? 'on' : 'off')
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(onChange: () => void) {
  const query = matchMedia(REDUCED)
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  query.addEventListener('change', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
    query.removeEventListener('change', onChange)
  }
}

/** Si las filas se mueven solas: lo que elija el visitante o, si no ha elegido, lo que diga su sistema. */
export function useMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => {
      const choice = localStorage.getItem(KEY)
      return choice ? choice === 'on' : !matchMedia(REDUCED).matches
    },
    () => false,
  )
}
