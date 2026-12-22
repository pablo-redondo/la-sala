'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { TmdbGenre } from '@/services/tmdb'
import { PROVIDERS } from '@/lib/providers'

type Option = { value: string; label: string }

const SORT: Option[] = [
  { value: 'popularity.desc', label: 'Más populares' },
  { value: 'vote_average.desc', label: 'Mejor valoradas' },
  { value: 'primary_release_date.desc', label: 'Más recientes' },
  { value: 'revenue.desc', label: 'Mayor recaudación' },
]
const RATING: Option[] = [
  { value: '', label: 'Cualquiera' },
  { value: '6', label: '6 o más' },
  { value: '7', label: '7 o más' },
  { value: '8', label: '8 o más' },
  { value: '9', label: '9 o más' },
]
const YEAR: Option[] = [
  { value: '', label: 'Cualquiera' },
  { value: '2025', label: '2025' },
  { value: '2024', label: '2024' },
  { value: '2023', label: '2023' },
  { value: '2022', label: '2022' },
  { value: '2020', label: '2020–2021' },
  { value: '2015', label: '2015–2019' },
  { value: '2010', label: '2010–2014' },
  { value: '2000', label: '2000–2009' },
  { value: '1990', label: '1990–1999' },
  { value: '1980', label: 'Antes de 1990' },
]

export default function DiscoverFilters({ genres, tvGenres }: { genres: TmdbGenre[]; tvGenres: TmdbGenre[] }) {
  const [open, setOpen] = useState(false)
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
    router.push(`/discover?${params}`, { scroll: false })
  }

  const group = (legend: string, key: string, options: Option[], fallback = '') => (
    <fieldset>
      <legend>{legend}</legend>
      <div className="options">
        {options.map(o => (
          <button key={o.value} type="button" aria-pressed={(sp.get(key) ?? fallback) === o.value} onClick={() => update(key, o.value)}>{o.label}</button>
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className="filters">
      <div className="kind" role="group" aria-label="Tipo">
        <button type="button" aria-pressed={type === 'movie'} onClick={() => update('type', 'movie')}>Películas</button>
        <button type="button" aria-pressed={type === 'tv'} onClick={() => update('type', 'tv')}>Series</button>
      </div>
      <button type="button" className="button filters-toggle" aria-expanded={open} aria-controls="filter-groups" onClick={() => setOpen(!open)}>
        {open ? 'Ocultar filtros' : active ? `Filtros (${active})` : 'Filtros'}
      </button>
      <div id="filter-groups" className={`filter-groups${open ? ' is-open' : ''}`}>
        {group('Género', 'genre', [{ value: '', label: 'Todos' }, ...(type === 'tv' ? tvGenres : genres).map(g => ({ value: String(g.id), label: g.name }))])}
        {group('Orden', 'sort', type === 'tv' ? SORT.slice(0, 2) : SORT, 'popularity.desc')}
        {group('Nota', 'rating', RATING)}
        {group('Plataforma', 'provider', [{ value: '', label: 'Todas' }, ...PROVIDERS.map(p => ({ value: p.id, label: p.name }))])}
        {type === 'movie' && group('Año', 'year', YEAR)}
      </div>
    </div>
  )
}
