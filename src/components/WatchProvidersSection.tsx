import Image from 'next/image'
import type { WatchProvider, WatchProviders } from '@/services/tmdb'

function Group({ title, providers }: { title: string; providers?: WatchProvider[] }) {
  if (!providers?.length) return null
  return (
    <div>
      <p>{title}</p>
      <ul>
        {providers.map(p => (
          <li key={p.provider_id}>
            <Image src={`https://image.tmdb.org/t/p/w92${p.logo_path}`} alt="" width={48} height={48} />
            {p.provider_name}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Sin datos de España se muestran los de EE. UU., y se dice. */
export default function WatchProvidersSection({ providers, inSpain = true }: { providers: WatchProviders; inSpain?: boolean }) {
  const hasAny = providers.flatrate?.length || providers.rent?.length || providers.buy?.length
  if (!hasAny && !providers.link) return null
  return (
    <section id="donde-verla">
      <div className="section-head"><h2>Dónde verla</h2></div>
      <div className="providers">
        <Group title="Con suscripción" providers={providers.flatrate} />
        <Group title="En alquiler" providers={providers.rent} />
        <Group title="En venta" providers={providers.buy} />
        <p>
          {inSpain ? 'Disponibilidad en España' : 'No hay datos de España; esta es la disponibilidad en otro país'}, según{' '}
          {providers.link ? <a href={providers.link} target="_blank" rel="noopener noreferrer" className="text-link">JustWatch</a> : 'JustWatch'}.
        </p>
      </div>
    </section>
  )
}
