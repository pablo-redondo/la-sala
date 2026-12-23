'use client'

import { useState, type CSSProperties } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import LinkPending from '@/components/LinkPending'
import Lockup from '@/components/Lockup'
import TmdbWatchlistButton from '@/components/TmdbWatchlistButton'
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb'
import { formatRating, type Media } from '@/lib/media'

/** Portada: un telón de franjas. La elegida se abre y tiñe toda la sala. */
export default function Curtain({ items }: { items: Media[] }) {
  const [active, setActive] = useState(0)
  if (!items.length) return null
  return (
    <section className="curtain" aria-label="Tendencias de la semana"
      data-light-base={getPosterUrl(items[active].poster, 'w185') ?? undefined}
      style={{ '--n': items.length } as CSSProperties}>
      {items.map((item, i) => {
        const open = i === active
        const image = getBackdropUrl(item.backdrop, 'w1280')
        return (
          <article key={item.id} className={`fold${open ? ' is-open' : ''}`} style={{ '--i': i } as CSSProperties}>
            <div className="fold-stage">
              {image && <Image src={image} alt="" fill sizes="100vw" priority={i === 0} loading={i === 0 ? undefined : 'lazy'} />}
              <div className="fold-body" inert={!open}>
                <Lockup text={item.title} as="h2" maxHeight={0.42} />
                <p className="fold-text">{item.overview}</p>
                <div className="actions">
                  <Link prefetch={false} href={item.href} className="ticket">Ver ficha<LinkPending /></Link>
                  <TmdbWatchlistButton tmdbId={Number(item.id)} type={item.kind} title={item.title}
                    posterPath={item.poster} year={item.year} rating={item.rating} />
                  <span className="fold-meta">
                    {item.year}
                    {item.rating !== null && <strong>{formatRating(item.rating)}</strong>}
                  </span>
                </div>
              </div>
            </div>
            {!open && (
              <button type="button" className="fold-tab" onClick={() => setActive(i)}
                data-light={getPosterUrl(item.poster, 'w185') ?? undefined}>
                <span>{item.title}</span>
              </button>
            )}
          </article>
        )
      })}
    </section>
  )
}
