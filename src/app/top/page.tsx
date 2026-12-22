export const revalidate = 3600

import Image from 'next/image'
import Link from 'next/link'
import { getTopRatedMovies, getTopRatedTV, discoverMovies, discoverTV } from '@/services/tmdb'
import Lockup from '@/components/Lockup'
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb'
import { formatRating, toMediaList, type Media, pageLight } from '@/lib/media'

const light = (m: Media) => getPosterUrl(m.poster, 'w185') ?? undefined

function Ranking({ id, title, items, href }: { id: string; title: string; items: Media[]; href: string }) {
  if (!items.length) return null
  return (
    <section id={id} className="wrap">
      <div className="section-head">
        <h2>{title}</h2>
        <Link href={href} prefetch={false} className="text-link">Ver todas</Link>
      </div>
      <div className="podium">
        {items.slice(0, 3).map((m, i) => {
          const image = getBackdropUrl(m.backdrop, 'w1280') ?? getPosterUrl(m.poster, 'w780')
          return (
            <Link key={m.id} href={m.href} prefetch={false} data-light={light(m)}>
              {image && <Image src={image} alt="" fill sizes="100vw" />}
              <span className="big-number">{i + 1}</span>
              <Lockup text={m.title} as="p" maxHeight={0.26} />
              {m.rating !== null && <span className="fold-meta" style={{ margin: '10px 0 0' }}>{m.year}<strong>{formatRating(m.rating)}</strong></span>}
            </Link>
          )
        })}
      </div>
      <ol className="ranking" start={4}>
        {items.slice(3).map((m, i) => (
          <li key={m.id}>
            <Link href={m.href} prefetch={false} className="rank" data-light={light(m)}>
              <span className="big-number">{i + 4}</span>
              <span className="poster-img">{m.poster && <Image src={getPosterUrl(m.poster, 'w185')!} alt="" fill sizes="62px" />}</span>
              <span><strong>{m.title}</strong>{m.year}</span>
              {m.rating !== null && <span className="score">{formatRating(m.rating)}</span>}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

const GENRES = [
  { title: 'Documentales', id: '99', votes: '300', kind: 'movie' },
  { title: 'Animación', id: '16', votes: '300', kind: 'movie' },
  { title: 'Ciencia ficción', id: '878', votes: '400', kind: 'movie' },
  { title: 'Suspense', id: '53', votes: '400', kind: 'movie' },
  { title: 'Comedia', id: '35', votes: '400', kind: 'movie' },
  { title: 'Terror', id: '27', votes: '300', kind: 'movie' },
  { title: 'Series de drama', id: '18', votes: '500', kind: 'tv' },
  { title: 'Series de crimen', id: '80', votes: '200', kind: 'tv' },
] as const

export default async function TopPage() {
  const [movies, tv, ...genres] = await Promise.all([
    getTopRatedMovies(),
    getTopRatedTV(),
    ...GENRES.map(g => (g.kind === 'tv' ? discoverTV : discoverMovies)({ with_genres: g.id, sort_by: 'vote_average.desc', 'vote_count.gte': g.votes })
      .then(r => toMediaList(r.results, g.kind, 8))),
  ])

  return (
    <>
      <div className="wrap page-head" data-light-base={pageLight(toMediaList(movies, 'movie', 1))}>
        <Lockup text="Lo mejor de todos los tiempos" maxHeight={0.26} />
        <p className="lede">Ordenado por la nota media de la comunidad de TMDB.</p>
        <nav className="tags" aria-label="En esta página">
          <a href="#movies">Películas</a><a href="#tv">Series</a><a href="#generos">Por género</a>
        </nav>
      </div>
      <div className="stack">
        <Ranking id="movies" title="Películas" items={toMediaList(movies, 'movie', 20)} href="/discover?sort=vote_average.desc&type=movie&rating=7" />
        <Ranking id="tv" title="Series" items={toMediaList(tv, 'tv', 20)} href="/discover?sort=vote_average.desc&type=tv&rating=7" />
        <section id="generos" className="wrap">
          <div className="section-head"><h2>Por género</h2></div>
          <div className="genre-tops">
            {GENRES.map((g, i) => genres[i].length > 0 && (
              <div key={g.title} className="genre-top">
                <h3>{g.title}</h3>
                <ol>
                  {genres[i].map(m => (
                    <li key={m.id}>
                      <Link href={m.href} prefetch={false} data-light={light(m)}>
                        <span>{m.title}</span>
                        <span>{m.rating !== null && formatRating(m.rating)}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
                <Link href={`/discover?genre=${g.id}&type=${g.kind}&sort=vote_average.desc`} prefetch={false} className="text-link">Ver más</Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
