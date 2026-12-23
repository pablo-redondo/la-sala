import Image from 'next/image'
import type { WatchProviders } from '@/services/tmdb'

/** Lo primero que se busca en una ficha: dónde verla, sin bajar. El detalle está en WatchProvidersSection. */
export default function WatchSummary({ providers, inSpain = true }: { providers: WatchProviders | null | undefined; inSpain?: boolean }) {
  const flat = providers?.flatrate ?? []
  const other = [...(providers?.rent ?? []), ...(providers?.buy ?? [])]
  const shown = [...new Map((flat.length ? flat : other).map(p => [p.provider_id, p])).values()].slice(0, 4)
  if (!shown.length) return null
  return (
    <a href="#donde-verla" className="watch">
      <span className="watch-logos">
        {shown.map(p => <Image key={p.provider_id} src={`https://image.tmdb.org/t/p/w92${p.logo_path}`} alt="" width={40} height={40} />)}
      </span>
      <span>
        <small>{flat.length ? 'Con suscripción en' : 'En alquiler o compra en'}{!inSpain && ' (EE. UU.)'}</small>
        <strong>{new Intl.ListFormat('es', { type: 'conjunction' }).format(shown.map(p => p.provider_name))}</strong>
      </span>
    </a>
  )
}
