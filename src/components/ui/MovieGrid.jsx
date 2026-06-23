import MovieCard from './MovieCard'

function SkeletonCard() {
  return (
    <div style={{ borderRadius: 'var(--r-md)', overflow: 'hidden', background: 'var(--canvas-2)' }}>
      <div className="skeleton" style={{ aspectRatio: '2/3', width: '100%' }} />
      <div style={{ padding: 'var(--space-3)' }}>
        <div className="skeleton" style={{ height: 12, width: '80%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 10, width: '50%' }} />
      </div>
    </div>
  )
}

export default function MovieGrid({ items, loading, skeletonCount = 12, emptyMessage = 'No results found.' }) {
  if (loading) {
    return (
      <div className="movie-grid">
        {Array.from({ length: skeletonCount }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (!items?.length) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-8) var(--space-5)', color: 'var(--ink-3)', fontSize: 'var(--text-sm)' }}>
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="movie-grid">
      {items.map(item => <MovieCard key={`${item.id}-${item.media_type || ''}`} item={item} />)}
    </div>
  )
}