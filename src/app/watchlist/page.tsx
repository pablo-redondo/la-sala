import Lockup from '@/components/Lockup'
import WatchlistClient from '@/components/WatchlistClient'

export default function WatchlistPage() {
  return (
    <>
      <div className="wrap page-head"><Lockup text="Mi lista" maxHeight={0.16} /></div>
      <div className="wrap" style={{ paddingTop: 'clamp(28px, 4vw, 56px)' }}><WatchlistClient /></div>
    </>
  )
}
