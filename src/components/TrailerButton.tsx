'use client'

import { useRef, useState } from 'react'

export default function TrailerButton({ videoKey }: { videoKey: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="ticket" onClick={() => { setOpen(true); dialog.current?.showModal() }}>
        Ver tráiler
      </button>
      <dialog ref={dialog} className="trailer" aria-label="Tráiler" onClose={() => setOpen(false)}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
        <button type="button" className="button" onClick={() => dialog.current?.close()}>Cerrar</button>
        {open && (
          <iframe src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; fullscreen" title="Tráiler" />
        )}
      </dialog>
    </>
  )
}
