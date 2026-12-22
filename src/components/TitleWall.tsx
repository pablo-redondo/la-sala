import type { CSSProperties } from 'react'
import Link from 'next/link'
import { getPosterUrl } from '@/lib/tmdb'
import { wall } from '@/lib/lockup'
import type { Media } from '@/lib/media'

type Props = { title: string; items: Media[]; href?: string; linkLabel?: string; id?: string }

/** Lista tipográfica: los títulos llenan el ancho como en un cartel. */
export default function TitleWall({ title, items, href, linkLabel = 'Ver el ranking', id }: Props) {
  if (!items.length) return null
  return (
    <section className="wall-slab wrap" id={id}>
      <div className="section-head">
        <h2>{title}</h2>
        {href && <Link href={href} prefetch={false} className="text-link">{linkLabel}</Link>}
      </div>
      <div className="lockup-box">
        <ul className="wall">
          {wall(items).map(row => (
            <li key={row.items[0].id} style={{ '--s': row.size, fontStretch: `${row.stretch}%` } as CSSProperties}>
              {row.items.map(item => (
                <Link key={item.id} href={item.href} prefetch={false} data-light={getPosterUrl(item.poster, 'w185') ?? undefined}>
                  {item.title}
                </Link>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
