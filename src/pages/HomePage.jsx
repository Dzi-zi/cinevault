import { useState, useEffect } from 'react'
import Hero from '../components/ui/Hero'
import SectionRow from '../components/ui/SectionRow'
import { getMovieTrending, getNowPlaying, getTopRated } from '../lib/api'

export default function HomePage() {
  const [trending, setTrending]     = useState([])
  const [nowPlaying, setNowPlaying] = useState([])
  const [topRated, setTopRated]     = useState([])
  const [topTV, setTopTV]           = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    Promise.all([
      getMovieTrending(),
      getNowPlaying(),
      getTopRated('movie'),
      getTopRated('tv'),
    ]).then(([tr, np, tm, tt]) => {
      setTrending(tr.results || [])
      setNowPlaying(np.results || [])
      setTopRated(tm.results || [])
      setTopTV(tt.results || [])
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <main>
      <Hero items={trending.slice(0, 6)} />
      <div style={{ paddingTop: 'var(--space-7)' }}>
        <SectionRow label="This week"      title="Trending everywhere" items={trending}  loading={loading} />
        <SectionRow label="In cinemas now" title="Now playing"         items={nowPlaying} loading={loading} />
        <SectionRow label="All time"       title="Top rated films"     items={topRated}   loading={loading} />
        <SectionRow label="Television"     title="Top rated shows"     items={topTV}      loading={loading} />
      </div>
    </main>
  )
}