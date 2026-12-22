'use client'

import { setMotion, useMotion } from '@/lib/use-motion'

export default function MotionToggle() {
  const on = useMotion()
  return (
    <button type="button" className="motion-toggle" onClick={() => setMotion(!on)}>
      {on ? 'Parar el movimiento de las filas' : 'Mover las filas solas'}
    </button>
  )
}
