import { getPosterUrl } from '@/lib/tmdb'
import type { TmdbMovieResult } from '@/services/tmdb'

export type MediaKind = 'movie' | 'tv'

/** Lo mínimo que necesita una tarjeta. */
export type Media = {
  id: number | string
  href: string
  title: string
  year: string
  poster: string | null
  backdrop: string | null
  rating: number | null
  overview: string
  kind: MediaKind
}

export function toMedia(item: TmdbMovieResult, kind: MediaKind): Media {
  return {
    id: item.id,
    href: `/tmdb/${kind}/${item.id}`,
    title: item.title ?? item.name ?? '',
    year: (item.release_date ?? item.first_air_date ?? '').slice(0, 4),
    poster: item.poster_path,
    backdrop: item.backdrop_path,
    rating: item.vote_average > 0 ? item.vote_average : null,
    overview: item.overview ?? '',
    kind,
  }
}

/** Imagen que da color a una página: el póster de su primer título. */
export function pageLight(items: Media[]): string | undefined {
  return getPosterUrl(items[0]?.poster ?? null, 'w185') ?? undefined
}

export function toMediaList(items: TmdbMovieResult[], kind: MediaKind, limit = 16): Media[] {
  return items.filter(i => i.poster_path).slice(0, limit).map(i => toMedia(i, kind))
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace('.', ',')
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('es-ES', { ...options, timeZone: 'UTC' })
}

export function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}

export type Room = { id: number; name: string; hue: number }

/** Géneros de TMDB como salas, cada una con su luz. */
export const MOVIE_ROOMS: Room[] = [
  { id: 878, name: 'Ciencia ficción', hue: 220 },
  { id: 27, name: 'Terror', hue: 20 },
  { id: 35, name: 'Comedia', hue: 90 },
  { id: 53, name: 'Suspense', hue: 165 },
  { id: 28, name: 'Acción', hue: 45 },
  { id: 16, name: 'Animación', hue: 330 },
  { id: 18, name: 'Drama', hue: 275 },
  { id: 10749, name: 'Romance', hue: 0 },
]

export const TV_ROOMS: Room[] = [
  { id: 10765, name: 'Fantasía y ciencia ficción', hue: 220 },
  { id: 80, name: 'Crimen', hue: 20 },
  { id: 35, name: 'Comedia', hue: 90 },
  { id: 10759, name: 'Acción y aventura', hue: 45 },
  { id: 18, name: 'Drama', hue: 275 },
  { id: 99, name: 'Documental', hue: 165 },
]
