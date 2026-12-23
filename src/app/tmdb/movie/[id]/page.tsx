export const revalidate = 3600

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTmdbMovieDetail } from '@/services/tmdb'
import type { TmdbReleaseDateEntry } from '@/services/tmdb'
import { isTmdbId } from '@/lib/ids'
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb'
import { formatDate, formatRuntime, toMediaList } from '@/lib/media'
import CastSection from '@/components/CastSection'
import { Datasheet, Gallery, Keywords, Reviews, Saga } from '@/components/DetailSections'
import Feature from '@/components/Feature'
import Shelf from '@/components/Shelf'
import TmdbWatchlistButton from '@/components/TmdbWatchlistButton'
import TrailerButton from '@/components/TrailerButton'
import WatchProvidersSection from '@/components/WatchProvidersSection'
import WatchSummary from '@/components/WatchSummary'

function pickTrailer(videos: { key: string; site: string; type: string; official: boolean }[]) {
  const yt = videos.filter(v => v.site === 'YouTube')
  return (yt.find(v => v.type === 'Trailer' && v.official) ?? yt.find(v => v.type === 'Trailer') ?? yt[0])?.key ?? null
}

function pickCertification(releaseDates: { results: { iso_3166_1: string; release_dates: TmdbReleaseDateEntry[] }[] } | undefined): string | null {
  if (!releaseDates?.results) return null
  const byCountry = (code: string) => {
    const country = releaseDates.results.find(r => r.iso_3166_1 === code)
    if (!country) return null
    const theatrical = country.release_dates.find(d => d.release_type === 3 && d.certification)
    const any = country.release_dates.find(d => d.certification)
    return (theatrical ?? any)?.certification ?? null
  }
  return byCountry('ES') ?? byCountry('US') ?? null
}

const millions = (n: number) => n ? `${Math.round(n / 1e6).toLocaleString('es')} M$` : null

/** Lo que se ve al compartir el enlace. La pestaña dice siempre «La Sala». */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const data = isTmdbId(id) ? await getTmdbMovieDetail(id) : null
  if (!data) return {}
  const description = data.overview || undefined
  const image = getBackdropUrl(data.backdrop_path, 'w1280')
  return { description, openGraph: { siteName: 'La Sala', locale: 'es_ES', type: 'video.movie', title: data.title, description, ...(image && { images: [image] }) } }
}

export default async function TmdbMoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isTmdbId(id)) notFound()
  const movie = await getTmdbMovieDetail(id)
  if (!movie) notFound()

  const trailerKey = pickTrailer(movie.videos?.results ?? [])
  const recs = toMediaList(movie.recommendations?.results ?? [], 'movie', 14)
  const similar = recs.length ? recs : toMediaList(movie.similar?.results ?? [], 'movie', 14)
  const crew = movie.credits?.crew ?? []
  const names = (jobs: string[], limit: number) => [...new Set(crew.filter(c => jobs.includes(c.job)).map(c => c.name))].slice(0, limit)
  const cast = (movie.credits?.cast ?? []).slice(0, 16)
  const spain = movie['watch/providers']?.results?.['ES']
  const providers = spain ?? movie['watch/providers']?.results?.['US'] ?? null
  const rating = movie.vote_average > 0 ? movie.vote_average : null
  const year = movie.release_date?.slice(0, 4) ?? ''

  return (
    <article className="stack" style={{ paddingTop: 0 }}>
      <Feature
        title={movie.title}
        back={{ href: '/discover', label: 'Volver a Descubrir' }}
        backdropUrl={getBackdropUrl(movie.backdrop_path, 'w1280')}
        posterUrl={getPosterUrl(movie.poster_path, 'w500')}
        lightUrl={getPosterUrl(movie.poster_path, 'w185')}
        rating={rating}
        ratingNote={`${movie.vote_count?.toLocaleString('es')} votos`}
        facts={[year, movie.runtime ? formatRuntime(movie.runtime) : null, pickCertification(movie.release_dates) && `Edad ${pickCertification(movie.release_dates)}`]}
        tagline={movie.tagline}
        overview={movie.overview}
        genres={movie.genres?.map(g => ({ name: g.name, href: `/discover?genre=${g.id}&type=movie` }))}
        billing={[
          { label: 'Una película de', names: names(['Director'], 3) },
          { label: 'con', names: cast.slice(0, 6).map(c => c.name) },
          { label: 'guion', names: names(['Screenplay', 'Writer', 'Story'], 3) },
          { label: 'música', names: names(['Original Music Composer'], 2) },
          { label: 'fotografía', names: names(['Director of Photography'], 1) },
        ]}
        watch={<WatchSummary providers={providers} inSpain={!!spain} />}
        actions={<>
          {trailerKey && <TrailerButton videoKey={trailerKey} />}
          <TmdbWatchlistButton tmdbId={movie.id} type="movie" title={movie.title} posterPath={movie.poster_path} year={year} rating={rating} />
          {movie.imdb_id && <a href={`https://www.imdb.com/title/${movie.imdb_id}/`} target="_blank" rel="noopener noreferrer" className="button">IMDb</a>}
        </>}
      />
      <div className="wrap pair">
        {providers && <WatchProvidersSection providers={providers} inSpain={!!spain} />}
        <Datasheet rows={[
          ['Título original', movie.original_title !== movie.title && movie.original_title],
          ['Estreno', movie.release_date && formatDate(movie.release_date)],
          ['Presupuesto', millions(movie.budget)],
          ['Recaudación', millions(movie.revenue)],
          ['Idiomas', movie.spoken_languages?.map(l => l.name).filter(Boolean).join(', ')],
          ['Producción', movie.production_companies?.map(c => c.name).join(', ')],
        ]} />
      </div>
      <CastSection cast={cast} />
      <Gallery images={movie.images?.backdrops} />
      {movie.belongs_to_collection && <Saga id={movie.belongs_to_collection.id} name={movie.belongs_to_collection.name} />}
      <Reviews reviews={movie.reviews?.results} />
      <Keywords items={movie.keywords?.keywords} />
      <Shelf title="Si te gusta, sigue por aquí" items={similar} size="large" />
    </article>
  )
}
