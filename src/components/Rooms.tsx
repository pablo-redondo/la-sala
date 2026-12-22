import type { CSSProperties } from 'react'
import Link from 'next/link'
import type { MediaKind, Room } from '@/lib/media'

/** Los géneros son salas: cada puerta tiene su número y su luz. */
export default function Rooms({ rooms, kind, title = 'Elige sala' }: { rooms: Room[]; kind: MediaKind; title?: string }) {
  return (
    <section className="wrap">
      <div className="section-head"><h2>{title}</h2></div>
      <ul className="rooms" style={{ '--cols': rooms.length % 4 ? 3 : 4 } as CSSProperties}>
        {rooms.map((room, i) => (
          <li key={room.id}>
            <Link href={`/discover?genre=${room.id}&type=${kind}`} prefetch={false} className="room tone" style={{ '--h': room.hue, '--c': 0.15 } as CSSProperties}>
              <span className="room-number" aria-hidden>{i + 1}</span>
              <span className="room-name">{room.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
