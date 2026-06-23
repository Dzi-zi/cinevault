import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Play, BookmarkPlus, BookmarkCheck, Star } from 'lucide-react'
import { img, getTitle, getYear, getMediaType } from '../../lib/tmdb'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Hero({ items = [] }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [visible, setVisible]     = useState(false)
  const { user, isInWatchlist, toggleWatchlist } = useAuth()

  // Fade content in whenever the active item changes
  useEffect(() => {
    setVisible(false)
    const t = setTimeout(() => setVisible(true), 50)
    return () => clearTimeout(t)
  }, [activeIdx])

  // Auto-rotate every 7 seconds
  useEffect(() => {
    if (items.length <= 1) return
    const timer = setInterval(() => {
      setActiveIdx(i => (i + 1) % Math.min(items.length, 6))
    }, 7000)
    return () => clearInterval(timer)
  }, [items.length])

   const item = items[activeIdx]
  if (!item) return <div style={{ height: 560, background: 'var(--canvas-1)' }} />

  const type       = getMediaType(item)
  
  const title      = getTitle(item)
  const inList     = isInWatchlist(item.id)
  const backdropUrl = img.backdrop(item.backdrop_path)

  async function handleWatchlist(e) {
    e.preventDefault()
    if (!user) { toast.error('Sign in to save to your watchlist'); return }
    await toggleWatchlist({ tmdbId: item.id, title, poster: item.poster_path, mediaType: type })
    toast.success(inList ? 'Removed from watchlist' : 'Added to watchlist')
  }

  return (
    <div style={{ position: 'relative', height: 560, overflow: 'hidden' }}>
      {backdropUrl && (
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${backdropUrl})`,
          backgroundSize: 'cover', backgroundPosition: 'center top',
          transition: 'opacity 0.6s var(--ease-in-out)',
          opacity: visible ? 1 : 0
        }} />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(11,11,15,0.92) 35%, rgba(11,11,15,0.3) 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--canvas-0) 0%, transparent 50%)' }} />

      <div className="container" style={{ position: 'relative', zIndex: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 56 }}>
        <div style={{
          maxWidth: 560,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(10px)',
          transition: 'opacity 0.5s var(--ease-out), transform 0.5s var(--ease-out)'
        }}>
          <span className="tag" style={{ marginBottom: 'var(--space-3)', display: 'inline-block' }}>
            {type === 'tv' ? 'TV Series' : 'Film'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 400, color: 'var(--ink-0)', lineHeight: 1.1, marginBottom: 'var(--space-3)' }}>
            {title}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
            {item.vote_average > 0 && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-sm)', color: 'var(--gold-bright)', fontWeight: 500 }}>
                <Star size={14} fill="currentColor" /> {item.vote_average.toFixed(1)}
              </span>
            )}
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)' }}>
              {getYear(item.release_date || item.first_air_date)}
            </span>
          </div>
          {item.overview && (
            <p style={{ fontSize: 'var(--text-sm)', color: 'rgba(240,239,233,0.72)', lineHeight: 1.65, marginBottom: 'var(--space-5)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {item.overview}
            </p>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <Link to={`/${type}/${item.id}`} className="btn btn-gold btn-lg">
              <Play size={16} fill="currentColor" /> Watch now
            </Link>
            <button className="btn btn-ghost btn-lg" onClick={handleWatchlist}>
              {inList ? <><BookmarkCheck size={16} /> In watchlist</> : <><BookmarkPlus size={16} /> Add to watchlist</>}
            </button>
          </div>
        </div>
      </div>

      {items.length > 1 && (
        <div style={{ position: 'absolute', bottom: 24, right: 'var(--space-5)', zIndex: 3, display: 'flex', gap: 8 }}>
          {items.slice(0, 6).map((it, i) => (
            <button key={it.id} onClick={() => setActiveIdx(i)}
              style={{ width: 48, height: 70, borderRadius: 'var(--r-sm)', backgroundImage: `url(${img.poster(it.poster_path, 'w92')})`, backgroundSize: 'cover', backgroundPosition: 'center', border: i === activeIdx ? '2px solid var(--gold-bright)' : '2px solid transparent', opacity: i === activeIdx ? 1 : 0.45, transition: 'opacity 0.2s, border-color 0.2s', cursor: 'pointer' }}
              aria-label={getTitle(it)} />
          ))}
        </div>
      )}
    </div>
  )
}