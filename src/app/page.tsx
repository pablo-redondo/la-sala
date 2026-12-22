export const revalidate = 3600

import { getTrendingMovies, getTrendingTV, discoverMovies, getTopRatedMovies, getTopRatedTV, getNowPlaying } from '@/services/tmdb'
import Curtain from '@/components/Curtain'
import Rooms from '@/components/Rooms'
import Shelf from '@/components/Shelf'
import TitleWall from '@/components/TitleWall'
import { MOVIE_ROOMS, toMediaList } from '@/lib/media'

export default async function HomePage() {
  const [trending, trendingTV, nowPlaying, topMovies, topTV, classics] = await Promise.all([
    getTrendingMovies(),
    getTrendingTV(),
    getNowPlaying(),
    getTopRatedMovies(),
    getTopRatedTV(),
    discoverMovies({ sort_by: 'vote_average.desc', 'vote_count.gte': '5000', 'primary_release_date.lte': '2000-12-31' }),
  ])
  const curtain = toMediaList(trending.filter(m => m.backdrop_path), 'movie', 7)

  return (
    <>
      <h1 className="sr-only">La Sala: descubre películas y series</h1>
      <Curtain items={curtain} />
      <div className="stack">
        <Shelf title="En cines ahora" items={toMediaList(nowPlaying, 'movie')} href="/estrenos" linkLabel="Ver la cartelera" size="large" />
        <Rooms rooms={MOVIE_ROOMS} kind="movie" />
        <Shelf title="Series de las que se habla" items={toMediaList(trendingTV, 'tv')} href="/tv" linkLabel="Todas las series" />
        <TitleWall title="Las mejores películas de la historia" items={toMediaList(topMovies, 'movie', 18)} href="/top#movies" />
        <Shelf title="Clásicos anteriores al 2000" items={toMediaList(classics.results, 'movie')} size="large" />
        <Shelf title="Las series mejor valoradas" items={toMediaList(topTV, 'tv')} href="/top#tv" linkLabel="Ver el ranking" />
      </div>
    </>
  )
}
