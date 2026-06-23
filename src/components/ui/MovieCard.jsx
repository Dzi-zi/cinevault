import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookmarkPlus, BookmarkCheck, Play } from 'lucide-react'
import { img, getYear, getTitle, getMediaType } from '../../lib/tmdb'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function MovieCard({ item }) {
  const [imgError, setImgError] = useState(false)
  const { user, isInWatchlist, toggleWatchlist } = useAuth()

  const type      = getMediaType(item)
  const detailPath = (type === 'movie' || type === 'tv') ? `/${type}/${item.id}` : `/movie/${item.id}`
  
  const title     = getTitle(item)
  const year      = getYear(item.release_date || item.first_air_date)
  const score     = item.vote_average ? item.vote_average.toFixed(1) : null
  const posterUrl = !imgError ? img.poster(item.poster_path) : null
  const inList    = isInWatchlist(item.id)

  async function handleWatchlist(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { toast.error('Sign in to save to your watchlist'); return }
    await toggleWatchlist({ tmdbId: item.id, title, poster: item.poster_path, mediaType: type })
    toast.success(inList ? 'Removed from watchlist' : 'Added to watchlist')
  }

  return (
    <Link to={detailPath} className="movie-card">
      {posterUrl ? (
        <img
          className="card-poster"
          src={posterUrl}
          alt={title}
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="card-poster" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--canvas-3)', color: 'var(--ink-4)', fontSize: 'var(--text-xs)', textAlign: 'center', padding: 'var(--space-3)' }}>
          {title}
        </div>
      )}

      {score && <div className="card-score">{score}</div>}
      {type === 'tv' && <div className="card-type-pill">TV</div>}

      <div className="card-overlay">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--gold-bright)', borderRadius: 'var(--r-sm)', padding: '5px 10px', color: 'var(--ink-6)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
            <Play size={11} fill="currentColor" /> Watch
          </div>
          <button
            onClick={handleWatchlist}
            style={{ background: 'rgba(11,11,15,0.7)', border: 'none', borderRadius: 'var(--r-sm)', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: inList ? 'var(--gold-bright)' : 'var(--ink-2)', transition: 'color 0.15s' }}
            aria-label={inList ? 'Remove from watchlist' : 'Add to watchlist'}>
            {inList ? <BookmarkCheck size={14} /> : <BookmarkPlus size={14} />}
          </button>
        </div>
      </div>

      <div className="card-info">
        <div className="card-title">{title}</div>
        <div className="card-meta">
          <span>{year}</span>
          {score && <><span>·</span><span style={{ color: 'var(--gold-bright)' }}>★ {score}</span></>}
        </div>
      </div>
    </Link>
  )
}