import { useNavigate } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import MovieGrid from '../components/ui/MovieGrid'

export default function WatchlistPage() {
  const { user, watchlist } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return (
      <main style={{ paddingTop: 90, minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Bookmark size={48} style={{ color: 'var(--ink-4)', margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--ink-0)', marginBottom: 8 }}>Sign in to view your watchlist</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)', marginBottom: 24 }}>Save movies and shows to watch later.</p>
          <button className="btn btn-gold" onClick={() => navigate('/')}>Go to home</button>
        </div>
      </main>
    )
  }

  const items = watchlist.map(w => ({
    id: w.tmdbId, title: w.title, name: w.title,
    poster_path: w.poster, media_type: w.mediaType,
  }))

  return (
    <main style={{ paddingTop: 90, paddingBottom: 'var(--space-8)' }}>
      <div className="container">
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <p className="section-label">Your list</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--ink-0)' }}>
            Watchlist
            <span style={{ fontSize: 'var(--text-md)', color: 'var(--ink-3)', fontFamily: 'var(--font-body)', fontWeight: 400, marginLeft: 12 }}>
              {watchlist.length} {watchlist.length === 1 ? 'title' : 'titles'}
            </span>
          </h1>
        </div>
        {watchlist.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8) 0', color: 'var(--ink-3)' }}>
            <Bookmark size={40} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
            <p style={{ fontSize: 'var(--text-sm)' }}>Nothing saved yet. Browse movies and shows to add titles here.</p>
          </div>
        ) : (
          <MovieGrid items={items} loading={false} />
        )}
      </div>
    </main>
  )
}