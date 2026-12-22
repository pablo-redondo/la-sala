export const revalidate = 3600

import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPersonDetail } from '@/services/tmdb'
import type { TmdbPersonCredit } from '@/services/tmdb'
import { isTmdbId } from '@/lib/ids'
import { getPosterUrl } from '@/lib/tmdb'
import { formatDate, toMedia } from '@/lib/media'
import Lockup from '@/components/Lockup'
import Poster from '@/components/Poster'
import Drift from '@/components/Drift'
import Shelf from '@/components/Shelf'

const DEPARTMENTS: Record<string, string> = { Acting: 'Interpretación', Directing: 'Dirección', Writing: 'Guion', Production: 'Producción', Sound: 'Música y sonido', Camera: 'Fotografía' }

/** Con póster, sin repetidos y de más a menos votos. */
function works(credits: TmdbPersonCredit[]): TmdbPersonCredit[] {
  const seen = new Set<string>()
  return credits
    .filter(c => {
      const key = `${c.media_type}-${c.id}`
      if (!c.poster_path || (c.media_type !== 'movie' && c.media_type !== 'tv') || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0))
}

function Filmography({ title, credits }: { title: string; credits: TmdbPersonCredit[] }) {
  if (!credits.length) return null
  return (
    <section className="wrap">
      <div className="section-head"><h2>{title}</h2></div>
      <div className="grid-posters">
        {credits.map(c => {
          const item = toMedia(c, c.media_type)
          return <Poster key={`${c.media_type}-${c.id}`} item={item} note={[item.year, c.character].filter(Boolean).join(', ')} />
        })}
      </div>
    </section>
  )
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isTmdbId(id)) notFound()
  const data = await getPersonDetail(id)
  if (!data) notFound()

  const { detail, credits, images } = data
  const photo = detail.profile_path ? `https://image.tmdb.org/t/p/h632${detail.profile_path}` : null
  const cast = works(credits.cast)
  const directed = works(credits.crew.filter(c => c.job === 'Director')).map(c => ({ ...c, character: undefined }))
  const photos = (images.profiles ?? []).filter(p => p.file_path !== detail.profile_path).slice(0, 10)
  const [intro, ...rest] = detail.biography.split(/\n+/).filter(Boolean)

  const birthday = detail.birthday ? new Date(detail.birthday) : null
  const until = detail.deathday ? new Date(detail.deathday) : new Date()
  const age = birthday ? Math.floor((until.getTime() - birthday.getTime()) / (365.25 * 864e5)) : null

  return (
    <div className="stack" style={{ paddingTop: 0 }}>
      <header className="wrap person" data-light-base={getPosterUrl(detail.profile_path, 'w185') ?? undefined}>
        {photo ? <Image src={photo} alt={detail.name} width={421} height={632} priority /> : <div className="face-img">{detail.name[0]}</div>}
        <div className="person-info">
          <Lockup text={detail.name} maxHeight={0.6} />
          <div className="facts">
            <span>{DEPARTMENTS[detail.known_for_department] ?? detail.known_for_department}</span>
            {detail.birthday && <span>{formatDate(detail.birthday)}{detail.deathday ? ` – ${formatDate(detail.deathday)}` : ''} ({age} años)</span>}
            {detail.place_of_birth && <span>{detail.place_of_birth}</span>}
          </div>
          {intro && (
            <div>
              <p className="lede">{intro}</p>
              {rest.length > 0 && (
                <details className="bio">
                  <summary>Leer la biografía completa</summary>
                  {rest.map((p, i) => <p key={i} className="lede" style={{ marginTop: 12 }}>{p}</p>)}
                </details>
              )}
            </div>
          )}
          {detail.imdb_id && (
            <div className="actions"><a href={`https://www.imdb.com/name/${detail.imdb_id}/`} target="_blank" rel="noopener noreferrer" className="button">IMDb</a></div>
          )}
        </div>
      </header>
      <Shelf title="Lo más conocido" items={(cast.length ? cast : directed).slice(0, 8).map(c => toMedia(c, c.media_type))} size="large" showKind />
      {photos.length > 1 && (
        <section>
          <div className="section-head wrap"><h2>Fotos</h2></div>
          <Drift className="strip">
            {photos.map(p => <li key={p.file_path} className="photo"><Image src={`https://image.tmdb.org/t/p/w342${p.file_path}`} alt="" fill sizes="230px" /></li>)}
          </Drift>
        </section>
      )}
      <Filmography title="Tras la cámara" credits={directed} />
      <Filmography title="Películas" credits={cast.filter(c => c.media_type === 'movie')} />
      <Filmography title="Series" credits={cast.filter(c => c.media_type === 'tv')} />
    </div>
  )
}
