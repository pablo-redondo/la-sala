'use client'

import { addToTmdbWatchlist, removeFromTmdbWatchlist, STORAGE_KEY, type TmdbWatchlistItem } from '@/lib/tmdb-watchlist'
import { useStoredList } from '@/lib/use-watchlist'

export default function TmdbWatchlistButton(item: Omit<TmdbWatchlistItem, 'addedAt'>) {
  const list = useStoredList<TmdbWatchlistItem>(STORAGE_KEY)
  const inList = !!list?.some(i => i.tmdbId === item.tmdbId && i.type === item.type)
  return (
    <button type="button" className="button" aria-pressed={inList}
      onClick={() => inList ? removeFromTmdbWatchlist(item.tmdbId, item.type) : addToTmdbWatchlist(item)}>
      {inList ? 'En mi lista' : 'Añadir a mi lista'}
    </button>
  )
}
