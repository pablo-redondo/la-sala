type CloudflareContext = { ctx?: { degraded?: boolean } }

/**
 * Marca la petición en curso como incompleta (ha fallado TMDB u OMDb) para que
 * worker/index.mjs no guarde en caché una página a medias. Fuera de Cloudflare no hace nada.
 */
export function markDegraded() {
  const context = (globalThis as Record<symbol, CloudflareContext | undefined>)[Symbol.for('__cloudflare-context__')]
  if (context?.ctx) context.ctx.degraded = true
}
