import Link from 'next/link'
import Logo from '@/components/Logo'
import MotionToggle from '@/components/MotionToggle'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <Link href="/" prefetch={false} className="wordmark"><Logo /></Link>
        <p>
          Diseñado y programado por <a href="https://pablo-redondo.dev" target="_blank" rel="noopener noreferrer">Pablo Redondo</a>.{' '}
          <a href="https://github.com/pablo-redondo/la-sala" target="_blank" rel="noopener noreferrer">Ver el código</a>.
          <br />
          Proyecto personal, no afiliado a TMDB ni OMDb. Datos de{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a> y{' '}
          <a href="https://www.omdbapi.com" target="_blank" rel="noopener noreferrer">OMDb</a>.
        </p>
        <MotionToggle />
      </div>
    </footer>
  )
}
