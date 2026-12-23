import type { CSSProperties } from 'react'
import Link from 'next/link'
import LinkPending from '@/components/LinkPending'
import type { MediaKind, Room } from '@/lib/media'

/** Los géneros son salas a oscuras: cada una con su pantalla encendida y su luz. */
export default function Rooms({ rooms, kind, title = 'Elige sala' }: { rooms: Room[]; kind: MediaKind; title?: string }) {
  return (
    <section className="wrap">
      <div className="section-head"><h2>{title}</h2></div>
      <ul className="rooms" style={{ '--cols': rooms.length % 4 ? 3 : 4 } as CSSProperties}>
        {rooms.map((room, i) => (
          <li key={room.id}>
            <Link href={`/discover?genre=${room.id}&type=${kind}`} prefetch={false} className="room tone" style={{ '--h': room.hue, '--c': 0.13 } as CSSProperties}>
              {/* La misma pantalla curva del logotipo. */}
              <svg className="room-screen" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden>
                <path className="room-floor" d="M8 47Q50 40 92 47L112 60H-12Z" />
                <path d="M8 6Q50 13 92 6V42Q50 35 8 42Z" />
              </svg>
              <span className="room-number" aria-hidden>{i + 1}</span>
              <span className="room-name">{room.name}</span>
              <LinkPending />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
