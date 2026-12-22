import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// Sin caché incremental: las páginas se guardan enteras delante del Worker (ver worker/index.mjs).
const config = {
  ...defineCloudflareConfig(),
  // `pnpm build` llama a OpenNext en Cloudflare; aquí hay que ir directo a Next para no entrar en bucle.
  buildCommand: 'pnpm exec next build',
}

export default config
