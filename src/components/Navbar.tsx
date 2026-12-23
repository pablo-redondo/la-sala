'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import Logo from '@/components/Logo'
import { closeOnBackdrop } from '@/lib/dialog'

const NAV = [
  { href: '/movies', label: 'Películas' },
  { href: '/tv', label: 'Series' },
  { href: '/estrenos', label: 'Estrenos' },
  { href: '/streaming', label: 'Streaming' },
  { href: '/top', label: 'Top' },
  { href: '/discover', label: 'Descubrir' },
]

const ICONS = {
  home: <path d="M4 11l8-7 8 7v9H4z" />,
  discover: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  list: <path d="M3 8V5h18v3a4 4 0 0 0 0 8v3H3v-3a4 4 0 0 0 0-8z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
}

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {ICONS[name]}
    </svg>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const search = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLDialogElement>(null)

  const current = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'page' as const : undefined

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '')
      if (e.key === '/' && !typing && !document.querySelector('dialog[open]')) {
        e.preventDefault()
        search.current?.showModal()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
    if (!q) return
    e.currentTarget.reset()
    search.current?.close()
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <Link prefetch={false} href="/" className="wordmark"><Logo /></Link>
          <nav className="top-links" aria-label="Principal">
            {NAV.map(({ href, label }) => (
              <Link key={href} prefetch={false} href={href} aria-current={current(href)}>{label}</Link>
            ))}
          </nav>
          <div className="top-tools">
            <button type="button" onClick={() => search.current?.showModal()}><Icon name="search" />Buscar</button>
            <Link prefetch={false} href="/watchlist" aria-current={current('/watchlist')}><Icon name="list" />Mi lista</Link>
          </div>
        </div>
      </header>

      <nav className="dock" aria-label="Navegación rápida">
        <Link prefetch={false} href="/" aria-current={current('/')}><Icon name="home" />Inicio</Link>
        <Link prefetch={false} href="/discover" aria-current={current('/discover')}><Icon name="discover" />Descubrir</Link>
        <button type="button" onClick={() => search.current?.showModal()}><Icon name="search" />Buscar</button>
        <Link prefetch={false} href="/watchlist" aria-current={current('/watchlist')}><Icon name="list" />Mi lista</Link>
        <button type="button" onClick={() => menu.current?.showModal()}><Icon name="menu" />Menú</button>
      </nav>

      <dialog ref={menu} className="sheet" aria-label="Menú" onClick={closeOnBackdrop}>
        <nav>
          {NAV.map(({ href, label }) => (
            <Link key={href} prefetch={false} href={href} aria-current={current(href)} onClick={() => menu.current?.close()}>{label}</Link>
          ))}
        </nav>
        <button type="button" className="button" onClick={() => menu.current?.close()}>Cerrar</button>
      </dialog>

      <dialog ref={search} className="sheet search-sheet" aria-label="Buscar" onClick={closeOnBackdrop}>
        <form onSubmit={onSearch} role="search">
          <label htmlFor="q">Busca una película, una serie o una persona</label>
          <input id="q" name="q" type="search" autoComplete="off" enterKeyHint="search" autoFocus />
          <div className="actions">
            <button type="submit" className="ticket">Buscar</button>
            <button type="button" className="button" onClick={() => search.current?.close()}>Cerrar</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
