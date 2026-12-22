import Link from 'next/link'
import MotionToggle from '@/components/MotionToggle'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <Link href="/" prefetch={false} className="wordmark">La Sala</Link>
        <p>
          Proyecto personal, no afiliado a TMDB ni OMDb. Datos de{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a> y{' '}
          <a href="https://www.omdbapi.com" target="_blank" rel="noopener noreferrer">OMDb</a>.
        </p>
        <MotionToggle />
      </div>
    </footer>
  )
}
