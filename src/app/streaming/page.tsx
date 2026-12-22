export const revalidate = 3600

import Link from 'next/link'
import { discoverMovies, discoverTV } from '@/services/tmdb'
import Drift from '@/components/Drift'
import Lockup from '@/components/Lockup'
import Poster from '@/components/Poster'
import { hueStyle } from '@/components/DetailSections'
import { PROVIDERS, type Provider } from '@/lib/providers'
import { toMediaList, type Media } from '@/lib/media'

async function fetchPlatform(provider: Provider): Promise<{ provider: Provider; items: Media[] }> {
  const opts = { with_watch_providers: provider.id, watch_region: 'ES', sort_by: 'popularity.desc', 'vote_count.gte': '10' }
  const [movies, tv] = await Promise.all([discoverMovies(opts), discoverTV(opts)])
  const m = toMediaList(movies.results, 'movie', 10)
  const t = toMediaList(tv.results, 'tv', 10)
  // Alterna películas y series para que la fila tenga variedad.
  const items = Array.from({ length: 10 }, (_, i) => [m[i], t[i]]).flat().filter(Boolean)
  return { provider, items }
}

export default async function StreamingPage() {
  const platforms = (await Promise.all(PROVIDERS.map(fetchPlatform))).filter(p => p.items.length)
  return (
    <>
      <div className="wrap page-head" style={{ paddingBottom: 40 }}>
        <Lockup text="Streaming" maxHeight={0.16} />
        <p className="lede">Lo más popular ahora mismo en cada plataforma, en España.</p>
        <nav className="tags" aria-label="Plataformas">
          {platforms.map(({ provider }) => <a key={provider.id} href={`#p${provider.id}`}>{provider.name}</a>)}
        </nav>
      </div>
      {platforms.map(({ provider, items }) => (
        <section key={provider.id} id={`p${provider.id}`} className="platform tone" style={hueStyle(provider.hue, provider.chroma)}>
          <div className="section-head wrap">
            <h2>{provider.name}</h2>
            <Link href={`/discover?type=movie&provider=${provider.id}`} prefetch={false} className="text-link">Ver todo su catálogo</Link>
          </div>
          <Drift className="shelf-row">
            {items.map(item => <li key={`${item.kind}-${item.id}`}><Poster item={item} showKind /></li>)}
          </Drift>
        </section>
      ))}
    </>
  )
}
