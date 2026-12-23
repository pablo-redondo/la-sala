export const revalidate = 3600

import { notFound, redirect } from 'next/navigation'
import { getTVDetail } from '@/services/tv'
import { getTVEnhancement } from '@/services/tmdb'
import { normalizePoster } from '@/lib/omdb'
import { isImdbId } from '@/lib/ids'
import { toMediaList } from '@/lib/media'
import CastSection from '@/components/CastSection'
import { Datasheet } from '@/components/DetailSections'
import Feature from '@/components/Feature'
import Shelf from '@/components/Shelf'
import TrailerButton from '@/components/TrailerButton'
import WatchlistButton from '@/components/WatchlistButton'
import WatchProvidersSection from '@/components/WatchProvidersSection'
import WatchSummary from '@/components/WatchSummary'

/** OMDb usa 'N/A' para los datos que no tiene. */
const known = (value?: string) => (value && value !== 'N/A' ? value : null)
const split = (value?: string) => known(value)?.split(', ') ?? []

export default async function TVDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isImdbId(id)) notFound()
  const [show, tmdb] = await Promise.all([getTVDetail(id), getTVEnhancement(id)])
  // Si OMDb no la tiene pero TMDB sí, se usa la ficha de TMDB.
  if (!show) {
    if (tmdb?.tmdbId) redirect(`/tmdb/tv/${tmdb.tmdbId}`)
    notFound()
  }

  const poster = normalizePoster(show.Poster)
  const recs = tmdb?.recommendations?.length ? tmdb.recommendations : tmdb?.similar ?? []

  return (
    <article className="stack" style={{ paddingTop: 0 }}>
      <Feature
        title={show.Title}
        back={{ href: '/tv', label: 'Volver a Series' }}
        backdropUrl={tmdb?.backdropUrl ?? null}
        posterUrl={poster}
        lightUrl={tmdb?.backdropUrl?.replace('/w1280/', '/w300/') ?? poster}
        rating={parseFloat(show.imdbRating) || null}
        ratingNote="en IMDb"
        facts={[known(show.Year), known(show.Runtime), show.totalSeasons && known(show.totalSeasons) && `${show.totalSeasons} temporadas`, known(show.Rated)]}
        overview={known(show.Plot) ?? undefined}
        genres={split(show.Genre).map(name => ({ name }))}
        billing={[
          { label: 'Una serie de', names: split(show.Writer).slice(0, 3) },
          { label: 'con', names: split(show.Actors) },
        ]}
        watch={<WatchSummary providers={tmdb?.providers} />}
        actions={<>
          {tmdb?.trailerKey && <TrailerButton videoKey={tmdb.trailerKey} />}
          <WatchlistButton movie={show} />
          <a href={`https://www.imdb.com/title/${show.imdbID}/`} target="_blank" rel="noopener noreferrer" className="button">IMDb</a>
        </>}
      />
      <div className="wrap pair">
        {tmdb?.providers && <WatchProvidersSection providers={tmdb.providers} />}
        <Datasheet rows={[
          ['Estreno', known(show.Released)],
          ['Premios', known(show.Awards)],
          ['Idioma', known(show.Language)],
          ['País', known(show.Country)],
        ]} />
      </div>
      {tmdb && <CastSection cast={tmdb.cast} />}
      <Shelf title="Si te gusta, sigue por aquí" items={toMediaList(recs, 'tv', 14)} size="large" />
    </article>
  )
}
