/// <reference types="react/canary" />
'use client'

import { usePathname } from 'next/navigation'
import { useEffect, ViewTransition, type ReactNode } from 'react'

const OPENING = 'is-opening'
const DETAIL = /^\/(movie|tv|tmdb\/(movie|tv|collection))\/[^/]+$/

/** La imagen que se convertirá en la pantalla de la ficha. */
function screenOf(link: HTMLAnchorElement) {
  return link.querySelector('.poster-img')
    ?? link.closest('.fold')?.querySelector('.fold-stage > img')
    ?? link.querySelector('img')
}

/**
 * Cambio de página: la vieja se apaga y la nueva se enciende. Si se pulsa una película,
 * su póster se abre hasta ser la imagen de la ficha (las dos llevan el nombre «screen»
 * en globals.css). El nombre se pone al pulsar porque un mismo título puede salir en
 * varias filas y no puede haber dos iguales.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  useEffect(() => {
    const clear = () => document.querySelectorAll(`.${OPENING}`).forEach(el => el.classList.remove(OPENING))
    function onClick(e: MouseEvent) {
      const link = (e.target as Element).closest?.('a')
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey || link.target === '_blank') return
      clear()
      if (link.origin === location.origin && DETAIL.test(link.pathname)) screenOf(link)?.classList.add(OPENING)
    }
    // Atrás y adelante no salen de ningún póster.
    window.addEventListener('popstate', clear)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('popstate', clear)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  return <ViewTransition key={pathname} default="none" enter="page" exit="page">{children}</ViewTransition>
}
