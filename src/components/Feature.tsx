import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Lockup from '@/components/Lockup'
import { formatRating } from '@/lib/media'

type Props = {
  title: string
  back: { href: string; label: string }
  backdropUrl: string | null
  posterUrl: string | null
  /** Imagen pequeña de la que sale el color de la página. */
  lightUrl: string | null
  rating: number | null
  ratingNote?: string
  facts: (string | null | undefined | false)[]
  actions: ReactNode
  /** Resumen de plataformas, junto a los botones. */
  watch?: ReactNode
  tagline?: string
  overview?: string
  genres?: { name: string; href?: string }[]
  billing?: { label: string; names: string[] }[]
}

/** Cabecera y ficha, común a películas y series de ambos catálogos. */
export default function Feature({ title, back, backdropUrl, posterUrl, lightUrl, rating, ratingNote, facts, actions, watch, tagline, overview, genres = [], billing = [] }: Props) {
  const credits = billing.filter(b => b.names.length)
  return (
    <>
      <header className="feature" data-light-base={lightUrl ?? undefined}>
        <div className="feature-img">
          {(backdropUrl ?? posterUrl) && <Image src={(backdropUrl ?? posterUrl)!} alt="" fill priority sizes="100vw" />}
        </div>
        <Link prefetch={false} href={back.href} className="back">{back.label}</Link>
        <div className="wrap feature-in">
          <Lockup text={title} maxHeight={0.4} />
          <div className="facts">
            {rating !== null && (
              <span><span className="score">{formatRating(rating)}</span> <small>{ratingNote}</small></span>
            )}
            {facts.filter(Boolean).map(f => <span key={String(f)}>{f}</span>)}
          </div>
          <div className="feature-bar">
            <div className="actions">{actions}</div>
            {watch}
          </div>
        </div>
      </header>
      <div className="wrap sheet-body">
        {posterUrl ? <Image src={posterUrl} alt={`Póster de ${title}`} width={500} height={750} className="sheet-poster" /> : <div />}
        <div className="sheet-main">
          {(tagline || overview) && (
            <div>
              {tagline && <p className="tagline">{tagline}</p>}
              {overview && <p className="synopsis">{overview}</p>}
            </div>
          )}
          {credits.length > 0 && (
            <dl className="billing" aria-label="Créditos">
              {credits.map(c => (
                <div key={c.label}><dt>{c.label}</dt>{c.names.map(n => <dd key={n}>{n} </dd>)}</div>
              ))}
            </dl>
          )}
          {genres.length > 0 && (
            <div className="tags">
              {genres.map(g => g.href
                ? <Link key={g.name} href={g.href} prefetch={false}>{g.name}</Link>
                : <span key={g.name}>{g.name}</span>)}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
