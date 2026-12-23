import type { MouseEvent } from 'react'

/** Pulsar fuera de un <dialog> lo cierra. Se mira la posición: el relleno del propio diálogo no cuenta como fuera. */
export function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
  const dialog = e.currentTarget
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  if (!inside) dialog.close()
}
