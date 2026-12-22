'use client'

import { addToWatchlist, removeFromWatchlist, KEY } from '@/lib/watchlist'
import { useStoredList } from '@/lib/use-watchlist'
import type { OmdbDetail } from '@/types/omdb'

export default function WatchlistButton({ movie }: { movie: OmdbDetail }) {
  const list = useStoredList<OmdbDetail>(KEY)
  const inList = !!list?.some(m => m.imdbID === movie.imdbID)
  return (
    <button type="button" className="button" aria-pressed={inList}
      onClick={() => inList ? removeFromWatchlist(movie.imdbID) : addToWatchlist(movie)}>
      {inList ? 'En mi lista' : 'Añadir a mi lista'}
    </button>
  )
}
