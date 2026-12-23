export const revalidate = 3600

import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTmdbTVDetail } from '@/services/tmdb'
import { isTmdbId } from '@/lib/ids'
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb'
import { formatDate, formatRuntime, toMediaList } from '@/lib/media'
import CastSection from '@/components/CastSection'
import { Datasheet, Gallery, Keywords, Reviews } from '@/components/DetailSections'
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

function pickContentRating(contentRatings: { results: { iso_3166_1: string; rating: string }[] } | undefined): string | null {
  if (!contentRatings?.results) return null
  const es = contentRatings.results.find(r => r.iso_3166_1 === 'ES')?.rating
  const us = contentRatings.results.find(r => r.iso_3166_1 === 'US')?.rating
  return es ?? us ?? null
}

/** Lo que se ve al compartir el enlace. La pestaña dice siempre «La Sala». */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const data = isTmdbId(id) ? await getTmdbTVDetail(id) : null
  if (!data) return {}
  const description = data.overview || undefined
  const image = getBackdropUrl(data.backdrop_path, 'w1280')
  return { description, openGraph: { siteName: 'La Sala', locale: 'es_ES', type: 'video.tv_show', title: data.name, description, ...(image && { images: [image] }) } }
}

export default async function TmdbTVPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isTmdbId(id)) notFound()
  const show = await getTmdbTVDetail(id)
  if (!show) notFound()

  const trailerKey = pickTrailer(show.videos?.results ?? [])
  const recs = toMediaList(show.recommendations?.results ?? [], 'tv', 14)
  const similar = recs.length ? recs : toMediaList(show.similar?.results ?? [], 'tv', 14)
  const cast = (show.credits?.cast ?? []).slice(0, 16)
  const spain = show['watch/providers']?.results?.['ES']
  const providers = spain ?? show['watch/providers']?.results?.['US'] ?? null
  const contentRating = pickContentRating(show.content_ratings)
  const seasons = (show.seasons ?? []).filter(s => s.season_number > 0)
  const rating = show.vote_average > 0 ? show.vote_average : null
  const year = show.first_air_date?.slice(0, 4) ?? ''
  const status = show.status === 'Ended' ? 'Finalizada' : show.status === 'Canceled' ? 'Cancelada' : show.status ? 'En emisión' : null

  return (
    <article className="stack" style={{ paddingTop: 0 }}>
      <Feature
        title={show.name}
        back={{ href: '/tv', label: 'Volver a Series' }}
        backdropUrl={getBackdropUrl(show.backdrop_path, 'w1280')}
        posterUrl={getPosterUrl(show.poster_path, 'w500')}
        lightUrl={getPosterUrl(show.poster_path, 'w185')}
        rating={rating}
        ratingNote={`${show.vote_count?.toLocaleString('es')} votos`}
        facts={[
          year, status,
          show.number_of_seasons > 0 && `${show.number_of_seasons} ${show.number_of_seasons === 1 ? 'temporada' : 'temporadas'}`,
          contentRating && `Edad ${contentRating}`,
        ]}
        tagline={show.tagline}
        overview={show.overview}
        genres={show.genres?.map(g => ({ name: g.name, href: `/discover?genre=${g.id}&type=tv` }))}
        billing={[
          { label: 'Una serie de', names: (show.created_by ?? []).slice(0, 3).map(c => c.name) },
          { label: 'con', names: cast.slice(0, 6).map(c => c.name) },
          { label: 'en', names: (show.networks ?? []).slice(0, 2).map(n => n.name) },
        ]}
        watch={<WatchSummary providers={providers} inSpain={!!spain} />}
        actions={<>
          {trailerKey && <TrailerButton videoKey={trailerKey} />}
          <TmdbWatchlistButton tmdbId={show.id} type="tv" title={show.name} posterPath={show.poster_path} year={year} rating={rating} />
        </>}
      />
      {seasons.length > 0 && (
        <section className="wrap">
          <div className="section-head"><h2>Temporadas</h2></div>
          <ul className="seasons">
            {seasons.map(season => {
              const poster = getPosterUrl(season.poster_path, 'w185')
              return (
                <li key={season.id}>
                  <Link href={`/tmdb/tv/${id}/temporada/${season.season_number}`} prefetch={false} className="season">
                    <span className="season-img">{poster && <Image src={poster} alt="" fill sizes="84px" />}</span>
                    <span className="season-info">
                      <strong>{season.name}</strong>
                      <span>{season.episode_count} {season.episode_count === 1 ? 'episodio' : 'episodios'}{season.air_date ? `, ${season.air_date.slice(0, 4)}` : ''}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <div className="wrap pair">
        {providers && <WatchProvidersSection providers={providers} inSpain={!!spain} />}
        <Datasheet rows={[
          ['Título original', show.original_name !== show.name && show.original_name],
          ['Estreno', show.first_air_date && formatDate(show.first_air_date)],
          ['Último episodio', show.last_air_date && formatDate(show.last_air_date)],
          ['Episodios', show.number_of_episodes > 0 && String(show.number_of_episodes)],
          ['Duración', show.episode_run_time?.[0] ? `${formatRuntime(show.episode_run_time[0])} por episodio` : null],
          ['Idiomas', show.spoken_languages?.map(l => l.name).filter(Boolean).join(', ')],
          ['Producción', show.production_companies?.map(c => c.name).join(', ')],
        ]} />
      </div>
      <CastSection cast={cast} />
      <Gallery images={show.images?.backdrops} />
      <Reviews reviews={show.reviews?.results} />
      <Keywords items={show.keywords?.results} />
      <Shelf title="Si te gusta, sigue por aquí" items={similar} size="large" />
    </article>
  )
}
