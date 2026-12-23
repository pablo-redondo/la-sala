import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Drift from '@/components/Drift'
import Lockup from '@/components/Lockup'
import type { TmdbImageEntry, TmdbReview } from '@/services/tmdb'
import { formatDate } from '@/lib/media'

export function Gallery({ images, limit = 10 }: { images?: TmdbImageEntry[]; limit?: number }) {
  const best = (images ?? []).filter(b => b.vote_average > 0).sort((a, b) => b.vote_average - a.vote_average).slice(0, limit)
  if (best.length < 2) return null
  return (
    <section>
      <div className="section-head wrap"><h2>Fotogramas</h2></div>
      <Drift className="strip">
        {best.map(img => (
          <li key={img.file_path} className="still">
            <Image src={`https://image.tmdb.org/t/p/w780${img.file_path}`} alt="" fill sizes="760px" />
          </li>
        ))}
      </Drift>
    </section>
  )
}

export function Reviews({ reviews }: { reviews?: TmdbReview[] }) {
  if (!reviews?.length) return null
  return (
    <section className="wrap">
      <div className="section-head"><h2>Lo que dice el público</h2></div>
      <div className="reviews">
        {reviews.slice(0, 3).map(r => (
          <figure key={r.id}>
            <blockquote>{r.content}</blockquote>
            {r.content.length > 420 && r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-link">Leer entera en TMDB</a>}
            <figcaption>
              {r.author}, {formatDate(r.created_at, { month: 'long', year: 'numeric' })}
              {r.author_details?.rating != null && <>. <strong>Le pone un {r.author_details.rating}</strong></>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export function Saga({ id, name }: { id: number; name: string }) {
  return (
    <section className="wrap">
      <Link href={`/tmdb/collection/${id}`} prefetch={false} className="saga">
        <Lockup text={name} as="p" maxHeight={0.3} />
        <u>Ver la saga completa</u>
      </Link>
    </section>
  )
}

export function Datasheet({ rows }: { rows: [string, string | null | undefined | false][] }) {
  const filled = rows.filter((r): r is [string, string] => !!r[1])
  if (!filled.length) return null
  return (
    <section>
      <div className="section-head"><h2>Ficha técnica</h2></div>
      <dl className="datasheet">
        {filled.flatMap(([label, value]) => [<dt key={label}>{label}</dt>, <dd key={`${label}-v`}>{value}</dd>])}
      </dl>
    </section>
  )
}

export function Keywords({ items }: { items?: { id: number; name: string }[] }) {
  if (!items?.length) return null
  return (
    <section className="wrap">
      <div className="section-head"><h2>Temas</h2></div>
      <div className="tags">
        {items.slice(0, 12).map(k => <Link key={k.id} href={`/search?q=${encodeURIComponent(k.name)}`} prefetch={false}>{k.name}</Link>)}
      </div>
    </section>
  )
}

export const hueStyle = (hue: number, chroma = 0.15) => ({ '--h': hue, '--c': chroma }) as CSSProperties
