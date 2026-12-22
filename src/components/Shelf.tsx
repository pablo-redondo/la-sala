import Link from 'next/link'
import Drift from '@/components/Drift'
import Poster from '@/components/Poster'
import type { Media } from '@/lib/media'

type Props = {
  title: string
  items: Media[]
  href?: string
  linkLabel?: string
  size?: 'large' | 'small'
  showKind?: boolean
}

/** Balda curva: los pósters de los extremos giran hacia ti, como una pantalla de cine. */
export default function Shelf({ title, items, href, linkLabel = 'Ver todo', size = 'small', showKind }: Props) {
  if (!items.length) return null
  return (
    <section className={`shelf shelf-${size}`}>
      <div className="section-head wrap">
        <h2>{title}</h2>
        {href && <Link href={href} prefetch={false} className="text-link">{linkLabel}</Link>}
      </div>
      <Drift className="shelf-row">
        {items.map(item => (
          <li key={`${item.kind}-${item.id}`}>
            <Poster item={item} showKind={showKind} sizes={size === 'large' ? '(max-width: 640px) 60vw, 300px' : '200px'} />
          </li>
        ))}
      </Drift>
    </section>
  )
}
