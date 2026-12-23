import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { multiSearch } from '@/services/tmdb'
import Lockup from '@/components/Lockup'
import Poster from '@/components/Poster'
import SearchField from '@/components/SearchField'
import { getPosterUrl } from '@/lib/tmdb'
import { toMedia, pageLight } from '@/lib/media'

const IDEAS = ['Interstellar', 'Breaking Bad', 'Parásitos', 'El padrino', 'Christopher Nolan']

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="wrap">
      <div className="section-head"><h2>{title}</h2></div>
      <div className="grid-posters">{children}</div>
    </section>
  )
}

function Ideas() {
  return (
    <div className="tags">
      {IDEAS.map(term => <Link key={term} href={`/search?q=${encodeURIComponent(term)}`} prefetch={false}>{term}</Link>)}
    </div>
  )
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams

  if (!q) {
    return (
      <div className="wrap page-head">
        <Lockup text="¿Qué buscas?" maxHeight={0.2} />
        <SearchField />
        <p className="lede">O empieza por una de estas ideas.</p>
        <Ideas />
      </div>
    )
  }

  const { movies, tv, people } = await multiSearch(q)

  if (!movies.length && !tv.length && !people.length) {
    return (
      <div className="wrap page-head">
        <Lockup text={q.slice(0, 60)} maxHeight={0.24} />
        <p className="lede">No hay nada con ese nombre. Revisa cómo está escrito o prueba con el título original.</p>
        <SearchField value={q} />
        <Ideas />
      </div>
    )
  }

  return (
    <>
      <div className="wrap page-head" data-light-base={pageLight([...movies.map(m => toMedia(m, 'movie')), ...tv.map(t => toMedia(t, 'tv'))])}>
        <Lockup text={q.slice(0, 60)} maxHeight={0.16} />
        <SearchField value={q} />
      </div>
      <div className="stack">
        {movies.length > 0 && <Section title="Películas">{movies.map(m => <Poster key={m.id} item={toMedia(m, 'movie')} />)}</Section>}
        {tv.length > 0 && <Section title="Series">{tv.map(s => <Poster key={s.id} item={toMedia(s, 'tv')} />)}</Section>}
        {people.length > 0 && (
          <Section title="Personas">
            {people.map(p => {
              const photo = getPosterUrl(p.profile_path, 'w342')
              return (
                <Link key={p.id} href={`/person/${p.id}`} prefetch={false} className="face" style={{ width: 'auto' }}>
                  <div className="face-img">{photo ? <Image src={photo} alt="" fill sizes="200px" /> : p.name[0]}</div>
                  <strong>{p.name}</strong>
                  <span>{p.known_for?.slice(0, 2).map(k => k.title ?? k.name).filter(Boolean).join(', ')}</span>
                </Link>
              )
            })}
          </Section>
        )}
      </div>
    </>
  )
}
