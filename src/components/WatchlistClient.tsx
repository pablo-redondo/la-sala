'use client'

import Image from 'next/image'
import Link from 'next/link'
import { KEY, removeFromWatchlist } from '@/lib/watchlist'
import { STORAGE_KEY, removeFromTmdbWatchlist, type TmdbWatchlistItem } from '@/lib/tmdb-watchlist'
import { useStoredList } from '@/lib/use-watchlist'
import { getPosterUrl } from '@/lib/tmdb'
import { formatRating } from '@/lib/media'
import type { OmdbDetail } from '@/types/omdb'

type Entry = { key: string; href: string; title: string; year: string; kind: string; poster: string | null; rating: number | null; remove: () => void }

function fromTmdb(i: TmdbWatchlistItem): Entry {
  return {
    key: `${i.type}-${i.tmdbId}`, href: `/tmdb/${i.type}/${i.tmdbId}`, title: i.title, year: i.year,
    kind: i.type === 'tv' ? 'Serie' : 'Película', poster: getPosterUrl(i.posterPath, 'w342'), rating: i.rating,
    remove: () => removeFromTmdbWatchlist(i.tmdbId, i.type),
  }
}

function fromOmdb(m: OmdbDetail): Entry {
  const series = m.Type === 'series'
  return {
    key: m.imdbID, href: `/${series ? 'tv' : 'movie'}/${m.imdbID}`, title: m.Title, year: m.Year,
    kind: series ? 'Serie' : 'Película', poster: m.Poster && m.Poster !== 'N/A' ? m.Poster : null,
    rating: parseFloat(m.imdbRating) || null, remove: () => removeFromWatchlist(m.imdbID),
  }
}

/** Cada título guardado es una entrada de cine; quitarlo es romper el resguardo. */
export default function WatchlistClient() {
  const tmdb = useStoredList<TmdbWatchlistItem>(STORAGE_KEY)
  const omdb = useStoredList<OmdbDetail>(KEY)
  if (!tmdb || !omdb) return null
  const entries = [...tmdb.map(fromTmdb), ...omdb.map(fromOmdb)]

  if (!entries.length) {
    return (
      <div className="empty">
        <h2>Todavía no has guardado nada</h2>
        <p className="lede">Pulsa «Añadir a mi lista» en la ficha de una película o serie y aparecerá aquí como una entrada.</p>
        <Link prefetch={false} href="/discover" className="ticket">Buscar algo que ver</Link>
      </div>
    )
  }

  return (
    <ul className="entries" data-light-base={entries[0].poster ?? undefined}>
      {entries.map(e => (
        <li key={e.key} className="entry">
          <Link href={e.href} prefetch={false} className="entry-main" data-light={e.poster ?? undefined}>
            <span className="poster-img">{e.poster && <Image src={e.poster} alt="" fill sizes="126px" />}</span>
            <span className="entry-text"><strong>{e.title}</strong><span>{[e.kind, e.year].filter(Boolean).join(', ')}</span></span>
          </Link>
          <div className="entry-stub">
            <b>{e.rating ? formatRating(e.rating) : ''}</b>
            <button type="button" onClick={e.remove} aria-label={`Quitar ${e.title} de mi lista`}>Quitar</button>
          </div>
        </li>
      ))}
    </ul>
  )
}
