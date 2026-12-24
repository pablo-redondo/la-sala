/**
 * El icono de la pestaña (src/app/icon.svg) y el nombre, teñidos con la luz de la sala.
 * La pantalla curva y las filas de butacas, que también son una señal.
 */
export default function Logo() {
  return (
    <>
      <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden>
        <path fill="var(--light)" d="M6 8Q32 16 58 8V33Q32 26 6 33Z" />
        <g fill="none" stroke="var(--light)" strokeWidth="5">
          <path opacity=".8" d="M15 41.5Q32 37 49 41.5" />
          <path opacity=".5" d="M10.5 50Q32 44.3 53.5 50" />
          <path opacity=".25" d="M6 58.5Q32 51.6 58 58.5" />
        </g>
      </svg>
      La Sala
    </>
  )
}
