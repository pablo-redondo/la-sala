import { Suspense } from 'react'
import Link from 'next/link'
import { getMovieGenres, getTVGenres, discoverMovies, discoverTV } from '@/services/tmdb'
import DiscoverFilters from '@/components/DiscoverFilters'
import Lockup from '@/components/Lockup'
import Poster from '@/components/Poster'
import { PROVIDERS } from '@/lib/providers'
import { activeFilters, discoverHref, type Filters } from '@/lib/filters'
import { toMediaList, pageLight } from '@/lib/media'

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const sp = await searchParams
  const type = sp.type === 'tv' ? 'tv' : 'movie'
  const genre = sp.genre ?? ''
  const year = sp.year ?? ''
  const currentPage = Math.max(1, parseInt(sp.page ?? '1') || 1)
  const provider = PROVIDERS.find(p => p.id === sp.provider)

  const params: Record<string, string> = { sort_by: sp.sort ?? 'popularity.desc', 'vote_count.gte': '30', page: String(currentPage) }
  if (genre) params.with_genres = genre
  if (sp.rating) params['vote_average.gte'] = sp.rating
  if (provider) { params.with_watch_providers = provider.id; params.watch_region = 'ES' }
  if (year) {
    const y = parseInt(year)
    const span = y >= 2022 ? 0 : y === 2020 ? 1 : y >= 2010 ? 4 : 9
    if (y >= 1990) params['primary_release_date.gte'] = `${y}-01-01`
    params['primary_release_date.lte'] = y >= 1990 ? `${y + span}-12-31` : '1989-12-31'
  }

  const [movieGenres, tvGenres, data] = await Promise.all([
    getMovieGenres(),
    getTVGenres(),
    type === 'tv' ? discoverTV(params) : discoverMovies(params),
  ])

  const results = toMediaList(data.results, type, 20)
  const totalPages = Math.min(data.total_pages, 20)
  const firstPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const genreName = (type === 'tv' ? tvGenres : movieGenres).find(g => String(g.id) === genre)?.name
  const active = activeFilters(sp, genreName)
  const kind = type === 'tv' ? 'series' : 'películas'

  return (
    <>
      <div className="wrap page-head" data-light-base={pageLight(results)}>
        <Lockup text={genreName ?? 'Descubrir'} maxHeight={0.16} />
        <p className="lede">{data.total_results.toLocaleString('es')} {kind}{provider ? ` en ${provider.name}` : ''}</p>
      </div>
      <div className="wrap discover">
        <Suspense fallback={null}>
          <DiscoverFilters genres={movieGenres} tvGenres={tvGenres} />
        </Suspense>
        <div className="results">
          {active.length > 0 && (
            <nav className="tags active-filters" aria-label="Filtros puestos">
              {active.map(f => (
                <Link key={f.label} href={f.href} prefetch={false} scroll={false} aria-label={`Quitar el filtro ${f.label}`}>
                  {f.label}
                  <svg viewBox="0 0 12 12" width="10" height="10" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M1 1l10 10M11 1L1 11" /></svg>
                </Link>
              ))}
              {active.length > 1 && <Link href={`/discover?type=${type}`} prefetch={false} scroll={false} className="clear">Quitar todos</Link>}
            </nav>
          )}
          {results.length === 0 ? (
            <div className="empty">
              <h2>Nada encaja con estos filtros</h2>
              <p className="lede">Prueba a quitar alguno, por ejemplo la nota o el año.</p>
              <Link prefetch={false} href={`/discover?type=${type}`} className="button">Quitar filtros</Link>
            </div>
          ) : (
            <div className="grid-posters">{results.map(m => <Poster key={m.id} item={m} />)}</div>
          )}
          {totalPages > 1 && (
            <nav className="pages" aria-label="Páginas">
              {currentPage > 1 && <Link href={discoverHref(sp, { page: String(currentPage - 1) })} prefetch={false}>Anterior</Link>}
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => firstPage + i).map(p => (
                <Link key={p} href={discoverHref(sp, { page: String(p) })} prefetch={false} aria-current={p === currentPage ? 'page' : undefined}>{p}</Link>
              ))}
              {currentPage < totalPages && <Link href={discoverHref(sp, { page: String(currentPage + 1) })} prefetch={false}>Siguiente</Link>}
            </nav>
          )}
        </div>
      </div>
    </>
  )
}
