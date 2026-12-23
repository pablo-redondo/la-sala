import { useId } from 'react'

/** El icono de la pestaña (src/app/icon.svg) y el nombre, teñidos con la luz de la sala. */
export default function Logo() {
  const glow = useId()
  return (
    <>
      <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden>
        <defs>
          <linearGradient id={glow} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--light)" stopOpacity=".7" />
            <stop offset="1" stopColor="var(--light)" stopOpacity=".05" />
          </linearGradient>
        </defs>
        <path fill={`url(#${glow})`} d="M7 45Q32 38 57 45L70 64H-6Z" />
        <path fill="var(--light)" d="M6 12Q32 20 58 12V40Q32 33 6 40Z" />
      </svg>
      La Sala
    </>
  )
}
