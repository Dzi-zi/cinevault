import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, Bookmark, Film } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getReviews } from '../lib/api'

export default function ProfilePage() {
  const { user, watchlist, logout } = useAuth()
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getReviews().then(d => setReviews(d.reviews || [])).finally(() => setLoading(false))
  }, [user])

  if (!user) { navigate('/'); return null }

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <main style={{ paddingTop: 90, paddingBottom: 'var(--space-8)' }}>
      <div className="container" style={{ maxWidth: 720 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)', marginBottom: 'var(--space-7)', padding: 'var(--space-6)', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--gold-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, color: 'var(--gold-bright)', fontFamily: 'var(--font-display)', flexShrink: 0 }}>
            {user.username[0].toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--ink-0)', marginBottom: 4 }}>{user.username}</h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)' }}>
              Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button onClick={() => { logout(); navigate('/') }} style={{ fontSize: 'var(--text-sm)', color: 'var(--coral)', background: 'none', border: 'none', cursor: 'pointer' }}>
            Sign out
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-7)' }}>
          {[
            { icon: <Bookmark size={18} />, value: watchlist.length, label: 'Watchlist' },
            { icon: <Star size={18} />,     value: reviews.length,   label: 'Reviews' },
            { icon: <Film size={18} />,     value: avgRating || '—', label: 'Avg. rating' },
          ].map(stat => (
            <div key={stat.label} style={{ padding: 'var(--space-5)', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ color: 'var(--gold-bright)', display: 'flex', justifyContent: 'center', marginBottom: 8 }}>{stat.icon}</div>
              <p style={{ fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)', color: 'var(--ink-0)', marginBottom: 4 }}>{stat.value}</p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)' }}>{stat.label}</p>
            </div>
          ))}
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--ink-0)', marginBottom: 'var(--space-4)' }}>Your reviews</h2>
        {loading ? (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)' }}>Loading...</p>
        ) : reviews.length === 0 ? (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)' }}>No reviews yet. Rate a title on its page.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {reviews.map(r => (
              <div key={r._id} onClick={() => navigate(`/${r.mediaType || 'movie'}/${r.tmdbId}`)}
                style={{ padding: 'var(--space-4)', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)', cursor: 'pointer', transition: 'border-color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(212,169,74,0.3)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: r.body ? 8 : 0 }}>
                  <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--ink-1)' }}>{r.title}</p>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--gold-bright)', fontSize: 'var(--text-sm)', fontWeight: 600, flexShrink: 0 }}>
                    <Star size={13} fill="currentColor" /> {r.rating}/10
                  </span>
                </div>
                {r.body && <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)', lineHeight: 1.6 }}>{r.body}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}