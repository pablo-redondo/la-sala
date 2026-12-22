const HOUR = 3600
const DAY = 24 * HOUR

// Fichas: cambian poco. Portadas, listas y buscador: cada hora.
const DETAIL = /^\/(movie|tv|person|tmdb)\/./

/**
 * Pasado `max-age` se sigue sirviendo la copia mientras se renueva por detrás, y también si la renovación falla.
 * No usar `s-maxage`: desactiva ambas cosas.
 */
export function edgeCacheControl(pathname) {
  const [fresh, stale] = DETAIL.test(pathname) ? [DAY, 7 * DAY] : [HOUR, DAY]
  return `public, max-age=${fresh}, stale-while-revalidate=${stale}, stale-if-error=${7 * DAY}`
}
