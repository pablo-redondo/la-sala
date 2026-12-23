import Image from 'next/image'
import Link from 'next/link'
import LinkPending from '@/components/LinkPending'
import { getPosterUrl } from '@/lib/tmdb'
import { formatRating, type Media } from '@/lib/media'

type Props = {
  item: Media
  /** Texto en lugar del año. */
  note?: string
  showKind?: boolean
  sizes?: string
}

export default function Poster({ item, note, showKind, sizes = '(max-width: 640px) 45vw, 220px' }: Props) {
  const src = getPosterUrl(item.poster, 'w342')
  const meta = [note ?? item.year, showKind ? (item.kind === 'tv' ? 'Serie' : 'Película') : null].filter(Boolean).join(', ')
  return (
    <Link href={item.href} prefetch={false} className="poster" data-light={getPosterUrl(item.poster, 'w185') ?? undefined}>
      <span className="poster-img">
        {src
          ? <Image src={src} alt="" fill sizes={sizes} />
          : <span className="poster-empty">{item.title}</span>}
        <LinkPending />
      </span>
      <span className="poster-title">{item.title}</span>
      <span className="poster-meta">
        <span>{meta}</span>
        {item.rating !== null && <span className="poster-rating">{formatRating(item.rating)}</span>}
      </span>
    </Link>
  )
}
