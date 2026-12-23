'use client'

import { useEffect } from 'react'
import Lockup from '@/components/Lockup'

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => { console.error(error) }, [error])
  return (
    <div className="wrap page-head dark-room">
      <Lockup text="Se ha cortado la película" maxHeight={0.3} />
      <p className="lede">Algo ha fallado al preparar esta página. Suele arreglarse al volver a intentarlo.</p>
      <div className="actions">
        <button type="button" className="ticket" onClick={() => unstable_retry()}>Volver a intentarlo</button>
        {/* Carga completa: si algo se ha roto en el navegador, empieza de cero. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="button">Ir a la portada</a>
      </div>
    </div>
  )
}
