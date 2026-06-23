import { useState, useEffect } from 'react'
import { discoverMedia, getGenres } from '../lib/api'
import MovieGrid from '../components/ui/MovieGrid'

export default function BrowsePage({ mediaType = 'movie' }) {
  const [genres, setGenres]         = useState([])
  const [activeGenre, setActiveGenre] = useState(null)
  const [sort, setSort]             = useState('popularity.desc')
  const [items, setItems]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    getGenres(mediaType).then(d => setGenres(d.genres || []))
  }, [mediaType])

  useEffect(() => {
    setLoading(true); setPage(1)
    discoverMedia({ type: mediaType, genre: activeGenre, sort, page: 1 })
      .then(d => { setItems(d.results || []); setTotalPages(d.total_pages || 1) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [mediaType, activeGenre, sort])

  async function loadMore() {
    const next = page + 1
    const d = await discoverMedia({ type: mediaType, genre: activeGenre, sort, page: next })
    setItems(prev => [...prev, ...(d.results || [])])
    setPage(next)
  }

  const pillStyle = (active) => ({
    fontSize: 'var(--text-xs)', fontWeight: 500,
    padding: '5px 14px', borderRadius: 20, cursor: 'pointer',
    border: active ? '1px solid var(--gold-bright)' : 'var(--border-subtle)',
    background: active ? 'rgba(212,169,74,0.1)' : 'transparent',
    color: active ? 'var(--gold-bright)' : 'var(--ink-3)',
    transition: 'all 0.15s'
  })

  return (
    <main style={{ paddingTop: 90, paddingBottom: 'var(--space-8)' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 'var(--space-5)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--ink-0)' }}>
            {mediaType === 'movie' ? 'Movies' : 'TV Shows'}
          </h1>
          <select value={sort} onChange={e => setSort(e.target.value)}
            style={{ background: 'var(--canvas-2)', border: 'var(--border-subtle)', borderRadius: 'var(--r-md)', color: 'var(--ink-1)', fontSize: 'var(--text-sm)', padding: '8px 14px', outline: 'none', cursor: 'pointer' }}>
            <option value="popularity.desc">Most popular</option>
            <option value="vote_average.desc">Top rated</option>
            <option value="release_date.desc">Newest first</option>
            <option value="revenue.desc">Box office</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-6)' }}>
          <button onClick={() => setActiveGenre(null)} style={pillStyle(!activeGenre)}>All</button>
          {genres.map(g => (
            <button key={g.id} onClick={() => setActiveGenre(activeGenre === g.id ? null : g.id)} style={pillStyle(activeGenre === g.id)}>
              {g.name}
            </button>
          ))}
        </div>

        <MovieGrid items={items} loading={loading} skeletonCount={20} />

        {!loading && page < totalPages && items.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: 'var(--space-6)' }}>
            <button className="btn btn-ghost" onClick={loadMore}>Load more</button>
          </div>
        )}
      </div>
    </main>
  )
}