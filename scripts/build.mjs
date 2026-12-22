// Cloudflare (Workers Builds) necesita el Worker de OpenNext; en local y en Vercel basta con `next build`.
import { spawnSync } from 'node:child_process'

const command = process.env.WORKERS_CI ? 'opennextjs-cloudflare build' : 'next build'
const { status } = spawnSync(command, { stdio: 'inherit', shell: true })
process.exit(status ?? 1)
