// Entrada del Worker: envuelve al de OpenNext y decide qué respuestas guarda Workers Cache.
import openNext from '../.open-next/worker.js'
import { edgeCacheControl } from './cache-policy.mjs'

const HEADER = 'Cloudflare-CDN-Cache-Control'
const PAGE = /^text\/(html|x-component)/

const worker = {
  async fetch(request, env, ctx) {
    // src/lib/degraded.ts apunta aquí los fallos de TMDB y OMDb de esta petición.
    ctx.degraded = false
    const response = await openNext.fetch(request, env, ctx)
    const isPage = request.method === 'GET' && response.status === 200 && PAGE.test(response.headers.get('content-type') ?? '')
    if (!isPage) {
      const headers = new Headers(response.headers)
      headers.set(HEADER, 'no-store')
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
    }
    // Hay que esperar a la página entera: hasta entonces no se sabe si algún dato ha fallado.
    const body = await response.arrayBuffer()
    const headers = new Headers(response.headers)
    headers.set(HEADER, ctx.degraded ? 'no-store' : edgeCacheControl(new URL(request.url).pathname))
    return new Response(body, { status: 200, headers })
  },
}

export default worker
