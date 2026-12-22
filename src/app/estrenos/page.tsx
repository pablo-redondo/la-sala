export const revalidate = 3600

import Image from 'next/image'
import Link from 'next/link'
import { getNowPlaying, getUpcomingMovies } from '@/services/tmdb'
import Lockup from '@/components/Lockup'
import Poster from '@/components/Poster'
import { getPosterUrl } from '@/lib/tmdb'
import { formatDate, toMediaList, pageLight } from '@/lib/media'

export default async function EstrenosPage() {
  const [nowPlaying, upcoming] = await Promise.all([getNowPlaying(), getUpcomingMovies()])
  const now = toMediaList(nowPlaying, 'movie', 20)
  const today = new Date().toISOString().slice(0, 10)

  const months = new Map<string, typeof upcoming>()
  upcoming
    .filter(m => m.poster_path && (m.release_date ?? '') >= today)
    .sort((a, b) => a.release_date!.localeCompare(b.release_date!))
    .forEach(m => {
      const key = m.release_date!.slice(0, 7)
      months.set(key, [...(months.get(key) ?? []), m])
    })

  return (
    <>
      <div className="wrap page-head" data-light-base={pageLight(now)}>
        <Lockup text="Estrenos" maxHeight={0.16} />
        <nav className="tags" aria-label="En esta página">
          <a href="#en-cines">En cines</a>
          {months.size > 0 && <a href="#proximos">Próximamente</a>}
        </nav>
      </div>
      <div className="stack">
        {now.length > 0 && (
          <section id="en-cines" className="wrap">
            <div className="section-head"><h2>En cines ahora</h2></div>
            <div className="grid-posters">{now.map(m => <Poster key={m.id} item={m} />)}</div>
          </section>
        )}
        {months.size > 0 && (
          <section id="proximos" className="wrap">
            <div className="section-head"><h2>Próximamente</h2></div>
            {[...months].map(([month, movies]) => (
              <div key={month} className="month">
                <h3>{formatDate(`${month}-01`, { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}</h3>
                <ul>
                  {movies.map(m => (
                    <li key={m.id}>
                      <Link href={`/tmdb/movie/${m.id}`} prefetch={false} className="release" data-light={getPosterUrl(m.poster_path, 'w185') ?? undefined}>
                        <time dateTime={m.release_date} className="big-number">{Number(m.release_date!.slice(8, 10))}</time>
                        <span className="poster-img"><Image src={getPosterUrl(m.poster_path, 'w185')!} alt="" fill sizes="110px" /></span>
                        <div>
                          <h4>{m.title}</h4>
                          {m.overview && <p>{m.overview}</p>}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}
      </div>
    </>
  )
}
