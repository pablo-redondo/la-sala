import { PROVIDERS } from './providers.ts'

export type Option = { value: string; label: string }

export const SORT: Option[] = [
  { value: 'popularity.desc', label: 'Más populares' },
  { value: 'vote_average.desc', label: 'Mejor valoradas' },
  { value: 'primary_release_date.desc', label: 'Más recientes' },
  { value: 'revenue.desc', label: 'Mayor recaudación' },
]

export const RATING: Option[] = [
  { value: '', label: 'Cualquiera' },
  ...['6', '7', '8', '9'].map(n => ({ value: n, label: `${n} o más` })),
]

/** Los años sueltos llegan hasta el actual; antes, por tramos. */
export function yearOptions(now = new Date().getFullYear()): Option[] {
  const single = Array.from({ length: now - 2021 }, (_, i) => String(now - i))
  return [
    { value: '', label: 'Cualquiera' },
    ...single.map(y => ({ value: y, label: y })),
    { value: '2020', label: '2020–2021' },
    { value: '2015', label: '2015–2019' },
    { value: '2010', label: '2010–2014' },
    { value: '2000', label: '2000–2009' },
    { value: '1990', label: '1990–1999' },
    { value: '1980', label: 'Antes de 1990' },
  ]
}

export const PROVIDER: Option[] = [{ value: '', label: 'Todas' }, ...PROVIDERS.map(p => ({ value: p.id, label: p.name }))]

export type Filters = { type?: string; genre?: string; sort?: string; rating?: string; year?: string; provider?: string; page?: string }

const KEYS = ['type', 'genre', 'sort', 'rating', 'provider', 'year', 'page'] as const

/** Enlace a Descubrir con estos filtros y los cambios indicados. */
export function discoverHref(filters: Filters, change: Filters = {}): string {
  const next = { ...filters, ...change }
  const params = new URLSearchParams()
  for (const key of KEYS) if (next[key]) params.set(key, next[key])
  const query = params.toString()
  return query ? `/discover?${query}` : '/discover'
}

/** Los filtros puestos, cada uno con el enlace que lo quita. */
export function activeFilters(filters: Filters, genreName?: string): { label: string; href: string }[] {
  const find = (options: Option[], value?: string) => value ? options.find(o => o.value === value)?.label : undefined
  const labels: [keyof Filters, string | undefined][] = [
    ['genre', filters.genre ? genreName : undefined],
    ['sort', filters.sort === SORT[0].value ? undefined : find(SORT, filters.sort)],
    ['rating', filters.rating && find(RATING, filters.rating) ? `Nota ${filters.rating} o más` : undefined],
    ['provider', find(PROVIDER, filters.provider)],
    ['year', find(yearOptions(), filters.year)],
  ]
  return labels.flatMap(([key, label]) => label ? [{ label, href: discoverHref(filters, { [key]: undefined, page: undefined }) }] : [])
}
