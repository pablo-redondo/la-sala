export const revalidate = 3600

import { discoverMovies, getTopRatedMovies, getTrendingMovies } from '@/services/tmdb'
import Lockup from '@/components/Lockup'
import Rooms from '@/components/Rooms'
import Shelf from '@/components/Shelf'
import TitleWall from '@/components/TitleWall'
import { MOVIE_ROOMS, toMediaList, pageLight } from '@/lib/media'

const byGenre = (id: string, votes = '100', sort = 'popularity.desc') =>
  discoverMovies({ with_genres: id, sort_by: sort, 'vote_count.gte': votes }).then(r => toMediaList(r.results, 'movie'))

export default async function MoviesPage() {
  const [trending, topRated, scifi, thriller, action, drama, horror, animation] = await Promise.all([
    getTrendingMovies(),
    getTopRatedMovies(),
    byGenre('878'), byGenre('53'), byGenre('28'), byGenre('18', '1000', 'vote_average.desc'), byGenre('27'), byGenre('16', '50'),
  ])
  const all = (id: number) => `/discover?genre=${id}&type=movie`

  return (
    <>
      <div className="wrap page-head" data-light-base={pageLight(toMediaList(trending, 'movie', 1))}><Lockup text="Películas" maxHeight={0.16} /></div>
      <div className="stack">
        <Shelf title="Tendencias de la semana" items={toMediaList(trending, 'movie')} href="/discover?type=movie" size="large" />
        <Rooms rooms={MOVIE_ROOMS} kind="movie" />
        <Shelf title="Acción" items={action} href={all(28)} />
        <Shelf title="Ciencia ficción" items={scifi} href={all(878)} />
        <TitleWall title="Mejor valoradas de la historia" items={toMediaList(topRated, 'movie', 18)} href="/top#movies" />
        <Shelf title="Suspense" items={thriller} href={all(53)} />
        <Shelf title="Dramas que hay que ver" items={drama} href={all(18)} size="large" />
        <Shelf title="Terror" items={horror} href={all(27)} />
        <Shelf title="Animación" items={animation} href={all(16)} />
      </div>
    </>
  )
}
