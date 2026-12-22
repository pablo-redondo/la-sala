export const revalidate = 3600

import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTVSeason, getTmdbTVDetail } from '@/services/tmdb'
import { isTmdbId } from '@/lib/ids'
import { getPosterUrl } from '@/lib/tmdb'
import { formatDate, formatRating, formatRuntime } from '@/lib/media'
import Lockup from '@/components/Lockup'

export default async function SeasonPage({ params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params
  if (!isTmdbId(id) || !/^\d{1,3}$/.test(n)) notFound()
  const seasonNumber = parseInt(n, 10)
  const [season, show] = await Promise.all([getTVSeason(id, seasonNumber), getTmdbTVDetail(id)])
  if (!season) notFound()
  const episodes = season.episodes ?? []

  return (
    <>
      <div className="wrap page-head" data-light-base={getPosterUrl(season.poster_path ?? show?.poster_path ?? null, 'w185') ?? undefined}>
        <p><Link prefetch={false} href={`/tmdb/tv/${id}`} className="text-link">Volver a {show?.name ?? 'la serie'}</Link></p>
        <Lockup text={season.name} maxHeight={0.18} />
        {season.overview && <p className="lede">{season.overview}</p>}
        {show && show.number_of_seasons > 1 && (
          <nav className="tags" aria-label="Temporadas">
            {Array.from({ length: show.number_of_seasons }, (_, i) => i + 1).map(s => (
              <Link key={s} href={`/tmdb/tv/${id}/temporada/${s}`} prefetch={false} aria-current={s === seasonNumber ? 'page' : undefined}
                aria-label={`Temporada ${s}`}>T{s}</Link>
            ))}
          </nav>
        )}
      </div>
      <ol className="wrap" style={{ paddingTop: 'clamp(32px, 4vw, 64px)' }}>
        {episodes.map(ep => (
          <li key={ep.id} className="episode">
            <span className="big-number">{ep.episode_number}</span>
            <div className="still">
              {ep.still_path && <Image src={`https://image.tmdb.org/t/p/w780${ep.still_path}`} alt="" fill sizes="400px" />}
            </div>
            <div>
              <h2>{ep.name}</h2>
              <p>
                {[ep.air_date && formatDate(ep.air_date), ep.runtime && formatRuntime(ep.runtime), ep.vote_average > 0 && `nota ${formatRating(ep.vote_average)}`].filter(Boolean).join(', ')}
              </p>
              {ep.overview && <p>{ep.overview}</p>}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
