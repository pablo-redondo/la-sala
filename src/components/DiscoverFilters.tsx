'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { TmdbGenre } from '@/services/tmdb'
import { PROVIDER, RATING, SORT, yearOptions, type Option } from '@/lib/filters'

export default function DiscoverFilters({ genres, tvGenres }: { genres: TmdbGenre[]; tvGenres: TmdbGenre[] }) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const router = useRouter()
  const sp = useSearchParams()
  const type = sp.get('type') === 'tv' ? 'tv' : 'movie'

  const active = ['genre', 'sort', 'rating', 'provider', 'year'].filter(k => sp.get(k)).length

  function update(key: string, value: string) {
    const params = new URLSearchParams(sp.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    // Los géneros de películas y series tienen identificadores distintos.
    if (key === 'type') params.delete('genre')
    startTransition(() => router.push(`/discover?${params}`, { scroll: false }))
  }

  const group = (legend: string, key: string, options: Option[], { fallback = '', open = false } = {}) => {
    const value = sp.get(key) ?? fallback
    return (
      <details open={open}>
        <summary>{legend}<span>{options.find(o => o.value === value)?.label}</span></summary>
        <div className="options" role="group" aria-label={legend}>
          {options.map(o => (
            <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => update(key, o.value)}>{o.label}</button>
          ))}
        </div>
      </details>
    )
  }

  return (
    <div className="filters" aria-busy={pending}>
      <div className="kind" role="group" aria-label="Tipo">
        <button type="button" aria-pressed={type === 'movie'} onClick={() => update('type', 'movie')}>Películas</button>
        <button type="button" aria-pressed={type === 'tv'} onClick={() => update('type', 'tv')}>Series</button>
      </div>
      <button type="button" className="button filters-toggle" aria-expanded={open} aria-controls="filter-groups" onClick={() => setOpen(!open)}>
        {open ? 'Ocultar filtros' : active ? `Filtros (${active})` : 'Filtros'}
      </button>
      <div id="filter-groups" className={`filter-groups${open ? ' is-open' : ''}`}>
        {group('Género', 'genre', [{ value: '', label: 'Todos' }, ...(type === 'tv' ? tvGenres : genres).map(g => ({ value: String(g.id), label: g.name }))], { open: true })}
        {group('Orden', 'sort', type === 'tv' ? SORT.slice(0, 2) : SORT, { fallback: SORT[0].value })}
        {group('Nota', 'rating', RATING)}
        {group('Plataforma', 'provider', PROVIDER, { open: true })}
        {type === 'movie' && group('Año', 'year', yearOptions())}
      </div>
    </div>
  )
}
