export const revalidate = 3600

import { notFound, redirect } from 'next/navigation'
import { getMovieDetail } from '@/services/movies'
import { getMovieEnhancement } from '@/services/tmdb'
import { normalizePoster } from '@/lib/omdb'
import { isImdbId } from '@/lib/ids'
import { toMediaList } from '@/lib/media'
import CastSection from '@/components/CastSection'
import { Datasheet, Saga } from '@/components/DetailSections'
import Feature from '@/components/Feature'
import Shelf from '@/components/Shelf'
import TrailerButton from '@/components/TrailerButton'
import WatchlistButton from '@/components/WatchlistButton'
import WatchProvidersSection from '@/components/WatchProvidersSection'
import WatchSummary from '@/components/WatchSummary'

/** OMDb usa 'N/A' para los datos que no tiene. */
const known = (value?: string) => (value && value !== 'N/A' ? value : null)
const split = (value?: string) => known(value)?.split(', ') ?? []

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isImdbId(id)) notFound()
  const [movie, tmdb] = await Promise.all([getMovieDetail(id), getMovieEnhancement(id)])
  // Si OMDb no la tiene pero TMDB sí, se usa la ficha de TMDB.
  if (!movie) {
    if (tmdb?.tmdbId) redirect(`/tmdb/movie/${tmdb.tmdbId}`)
    notFound()
  }

  const poster = normalizePoster(movie.Poster)
  const recs = tmdb?.recommendations?.length ? tmdb.recommendations : tmdb?.similar ?? []

  return (
    <article className="stack" style={{ paddingTop: 0 }}>
      <Feature
        title={movie.Title}
        back={{ href: '/movies', label: 'Volver a Películas' }}
        backdropUrl={tmdb?.backdropUrl ?? null}
        posterUrl={poster}
        lightUrl={tmdb?.backdropUrl?.replace('/w1280/', '/w300/') ?? poster}
        rating={parseFloat(movie.imdbRating) || null}
        ratingNote="en IMDb"
        facts={[known(movie.Year), known(movie.Runtime), known(movie.Rated)]}
        overview={known(movie.Plot) ?? undefined}
        genres={split(movie.Genre).map(name => ({ name }))}
        billing={[
          { label: 'Una película de', names: split(movie.Director).slice(0, 3) },
          { label: 'con', names: split(movie.Actors) },
        ]}
        watch={<WatchSummary providers={tmdb?.providers} />}
        actions={<>
          {tmdb?.trailerKey && <TrailerButton videoKey={tmdb.trailerKey} />}
          <WatchlistButton movie={movie} />
          <a href={`https://www.imdb.com/title/${movie.imdbID}/`} target="_blank" rel="noopener noreferrer" className="button">IMDb</a>
        </>}
      />
      <div className="wrap pair">
        {tmdb?.providers && <WatchProvidersSection providers={tmdb.providers} />}
        <Datasheet rows={[
          ['Estreno', known(movie.Released)],
          ['Premios', known(movie.Awards)],
          ['Idioma', known(movie.Language)],
          ['País', known(movie.Country)],
          ['Metascore', known(movie.Metascore)],
          ['Recaudación', known(movie.BoxOffice)],
        ]} />
      </div>
      {tmdb && <CastSection cast={tmdb.cast} />}
      {tmdb?.collection && (tmdb.collection.parts?.length ?? 0) > 1 && <Saga id={tmdb.collection.id} name={tmdb.collection.name} />}
      <Shelf title="Si te gusta, sigue por aquí" items={toMediaList(recs, 'movie', 14)} size="large" />
    </article>
  )
}
