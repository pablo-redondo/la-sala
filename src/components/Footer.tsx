import Lockup from '@/components/Lockup'
import MotionToggle from '@/components/MotionToggle'

export default function Footer() {
  return (
    <footer className="footer wrap">
      <Lockup text="La Sala" as="p" maxHeight={0.3} />
      <p>
        Proyecto personal, no afiliado a TMDB ni OMDb. Datos de{' '}
        <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a> y{' '}
        <a href="https://www.omdbapi.com" target="_blank" rel="noopener noreferrer">OMDb</a>.
      </p>
      <MotionToggle />
    </footer>
  )
}
