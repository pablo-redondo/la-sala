export const revalidate = 3600

import { discoverTV, getTopRatedTV, getTrendingTV, getTVAiringToday, getTVOnTheAir } from '@/services/tmdb'
import Lockup from '@/components/Lockup'
import Rooms from '@/components/Rooms'
import Shelf from '@/components/Shelf'
import TitleWall from '@/components/TitleWall'
import { TV_ROOMS, toMediaList, pageLight } from '@/lib/media'

const byGenre = (id: string, votes = '100', sort = 'popularity.desc') =>
  discoverTV({ with_genres: id, sort_by: sort, 'vote_count.gte': votes }).then(r => toMediaList(r.results, 'tv'))

export default async function TVPage() {
  const [trending, topRated, airingToday, onTheAir, crime, scifi, drama, comedy] = await Promise.all([
    getTrendingTV(),
    getTopRatedTV(),
    getTVAiringToday(),
    getTVOnTheAir(),
    byGenre('80'), byGenre('10765'), byGenre('18', '500', 'vote_average.desc'), byGenre('35'),
  ])
  const all = (id: number) => `/discover?genre=${id}&type=tv`

  return (
    <>
      <div className="wrap page-head" data-light-base={pageLight(toMediaList(trending, 'tv', 1))}><Lockup text="Series" maxHeight={0.16} /></div>
      <div className="stack">
        <Shelf title="Tendencias de la semana" items={toMediaList(trending, 'tv')} href="/discover?type=tv" size="large" />
        <Shelf title="Episodio nuevo hoy" items={toMediaList(airingToday, 'tv')} />
        <Rooms rooms={TV_ROOMS} kind="tv" />
        <Shelf title="En emisión esta semana" items={toMediaList(onTheAir, 'tv')} />
        <TitleWall title="Mejor valoradas de la historia" items={toMediaList(topRated, 'tv', 18)} href="/top#tv" />
        <Shelf title="Crimen" items={crime} href={all(80)} />
        <Shelf title="Dramas que hay que ver" items={drama} href={all(18)} size="large" />
        <Shelf title="Fantasía y ciencia ficción" items={scifi} href={all(10765)} />
        <Shelf title="Comedia" items={comedy} href={all(35)} />
      </div>
    </>
  )
}
