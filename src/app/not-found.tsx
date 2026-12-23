import Link from 'next/link'
import Lockup from '@/components/Lockup'
import SearchField from '@/components/SearchField'

export default function NotFound() {
  return (
    <div className="wrap page-head dark-room">
      <Lockup text="Sala vacía" maxHeight={0.3} />
      <p className="lede">Aquí no se proyecta nada. Puede que el enlace esté mal escrito o que el título ya no exista.</p>
      <SearchField />
      <div className="actions">
        <Link prefetch={false} href="/" className="button">Ir a la portada</Link>
        <Link prefetch={false} href="/discover" className="button">Descubrir</Link>
      </div>
    </div>
  )
}
