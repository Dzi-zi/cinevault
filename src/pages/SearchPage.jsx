import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { searchMedia } from '../lib/api'
import MovieGrid from '../components/ui/MovieGrid'

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery]       = useState(searchParams.get('q') || '')
  const [mediaType, setMediaType] = useState('multi')
  const [results, setResults]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [total, setTotal]       = useState(0)
  const debouncedQuery = useDebounce(query, 380)

  useEffect(() => {
    if (!debouncedQuery.trim()) { setResults([]); setTotal(0); return }
    setSearchParams({ q: debouncedQuery }, { replace: true })
    setLoading(true)
    searchMedia(debouncedQuery, mediaType)
      .then(d => { setResults(d.results || []); setTotal(d.total_results || 0) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [debouncedQuery, mediaType])

  return (
    <main style={{ paddingTop: 90, paddingBottom: 'var(--space-8)' }}>
      <div className="container">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--ink-0)', marginBottom: 'var(--space-5)' }}>Search</h1>

        <div style={{ position: 'relative', marginBottom: 'var(--space-5)' }}>
          <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }} />
          <input className="input" type="text" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search movies, TV shows..." autoFocus style={{ paddingLeft: 44, fontSize: 'var(--text-md)' }} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-6)', borderBottom: 'var(--border-subtle)', paddingBottom: 'var(--space-1)' }}>
          {[{ value: 'multi', label: 'All' }, { value: 'movie', label: 'Movies' }, { value: 'tv', label: 'TV Shows' }].map(t => (
            <button key={t.value} onClick={() => setMediaType(t.value)}
              style={{ background: 'none', border: 'none', borderBottom: mediaType === t.value ? '2px solid var(--gold-bright)' : '2px solid transparent', color: mediaType === t.value ? 'var(--ink-0)' : 'var(--ink-3)', fontSize: 'var(--text-sm)', fontWeight: 500, padding: '6px 14px', marginBottom: -1, cursor: 'pointer', transition: 'color 0.15s, border-color 0.15s' }}>
              {t.label}
            </button>
          ))}
        </div>

        {!loading && query && total > 0 && (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)', marginBottom: 'var(--space-4)' }}>
            {total.toLocaleString()} results for "{query}"
          </p>
        )}

        <MovieGrid items={results} loading={loading} skeletonCount={12}
          emptyMessage={query ? 'No results. Try a different search.' : 'Start typing to search.'} />
      </div>
    </main>
  )
}