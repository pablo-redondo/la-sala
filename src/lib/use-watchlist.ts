'use client'

import { useMemo, useSyncExternalStore } from 'react'

const EVENT = 'lasala:watchlist'

/** Guarda en localStorage y avisa a todos los componentes que leen la lista. */
export function writeList(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** Devuelve null hasta que el navegador ha leído la lista. */
export function useStoredList<T>(key: string): T[] | null {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key) ?? '[]', () => null)
  return useMemo(() => {
    if (raw === null) return null
    try {
      const list = JSON.parse(raw)
      return Array.isArray(list) ? list : []
    } catch {
      return []
    }
  }, [raw])
}
