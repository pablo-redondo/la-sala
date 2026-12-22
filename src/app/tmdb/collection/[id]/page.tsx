export const revalidate = 3600

import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getCollection } from '@/services/tmdb'
import { isTmdbId } from '@/lib/ids'
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb'
import { toMediaList } from '@/lib/media'
import Lockup from '@/components/Lockup'
import Poster from '@/components/Poster'

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isTmdbId(id)) notFound()
  const collection = await getCollection(id)
  if (!collection) notFound()

  const backdrop = getBackdropUrl(collection.backdrop_path, 'w1280')
  // Sin fecha de estreno van al final.
  const parts = toMediaList([...(collection.parts ?? [])].sort((a, b) => (a.release_date || '9999').localeCompare(b.release_date || '9999')), 'movie', 60)

  return (
    <>
      <header className="feature" data-light-base={getPosterUrl(collection.poster_path, 'w185') ?? undefined}>
        <div className="feature-img">{backdrop && <Image src={backdrop} alt="" fill priority sizes="100vw" />}</div>
        <div className="wrap feature-in">
          <Lockup text={collection.name} maxHeight={0.36} />
          {collection.overview && <p className="lede">{collection.overview}</p>}
        </div>
      </header>
      <section className="wrap" style={{ paddingTop: 'clamp(36px, 5vw, 72px)' }}>
        <div className="section-head"><h2>{parts.length} películas, por orden de estreno</h2></div>
        <div className="grid-posters">{parts.map(m => <Poster key={m.id} item={m} />)}</div>
      </section>
    </>
  )
}
