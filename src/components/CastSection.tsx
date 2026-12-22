import Image from 'next/image'
import Link from 'next/link'
import Drift from '@/components/Drift'
import type { TmdbCastMember } from '@/services/tmdb'
import { getPosterUrl } from '@/lib/tmdb'

export default function CastSection({ cast }: { cast: TmdbCastMember[] }) {
  if (!cast.length) return null
  return (
    <section>
      <div className="section-head wrap"><h2>Reparto</h2></div>
      <Drift className="strip">
        {cast.map(member => {
          const photo = getPosterUrl(member.profile_path, 'w342')
          return (
            <li key={member.id}>
              <Link href={`/person/${member.id}`} prefetch={false} className="face" style={{ display: 'block' }}>
                <div className="face-img">
                  {photo ? <Image src={photo} alt="" fill sizes="190px" /> : member.name[0]}
                </div>
                <strong>{member.name}</strong>
                {member.character && <span>{member.character.split('/')[0].trim()}</span>}
              </Link>
            </li>
          )
        })}
      </Drift>
    </section>
  )
}
