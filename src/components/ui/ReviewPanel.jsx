import { useState, useEffect } from 'react'
import { Star, Trash2 } from 'lucide-react'
import { saveReview, deleteReview, getReviews } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function ReviewPanel({ tmdbId, title, mediaType }) {
  const { user } = useAuth()
  const [review, setReview]           = useState(null)
  const [rating, setRating]           = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [body, setBody]               = useState('')
  const [saving, setSaving]           = useState(false)

  useEffect(() => {
    if (!user) return
    getReviews().then(d => {
      const existing = d.reviews?.find(r => r.tmdbId === tmdbId)
      if (existing) { setReview(existing); setRating(existing.rating); setBody(existing.body || '') }
    })
  }, [user, tmdbId])

  async function handleSave() {
    if (!rating) { toast.error('Select a rating first'); return }
    setSaving(true)
    try {
      await saveReview({ tmdbId, title, mediaType, rating, body })
      setReview({ tmdbId, title, mediaType, rating, body })
      toast.success('Review saved')
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  async function handleDelete() {
    setSaving(true)
    try {
      await deleteReview(tmdbId)
      setReview(null); setRating(0); setBody('')
      toast.success('Review removed')
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  if (!user) {
    return (
      <div style={{ padding: 'var(--space-5)', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)', textAlign: 'center' }}>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-3)' }}>Sign in to rate and review this title.</p>
      </div>
    )
  }

  const displayRating = hoverRating || rating

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--ink-0)', marginBottom: 'var(--space-4)' }}>
        {review ? `Your review of ${title}` : `Rate ${title}`}
      </h2>
      <div style={{ padding: 'var(--space-5)', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)' }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 'var(--space-4)' }}>
          {Array.from({ length: 5 }).map((_, i) => {
            const val = i + 1
            return (
              <button key={val}
                onMouseEnter={() => setHoverRating(val)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(val)}
                style={{ background: 'none', border: 'none', padding: 2, color: val <= displayRating ? 'var(--gold-bright)' : 'var(--ink-4)', transition: 'color 0.1s, transform 0.1s', transform: val <= displayRating ? 'scale(1.15)' : 'scale(1)' }}
                aria-label={`Rate ${val}`}>
                <Star size={20} fill={val <= displayRating ? 'currentColor' : 'none'} />
              </button>
            )
          })}
          {rating > 0 && <span style={{ marginLeft: 8, fontSize: 'var(--text-sm)', color: 'var(--gold-bright)', fontWeight: 500, alignSelf: 'center' }}>{rating}/5</span>}
        </div>
        <textarea value={body} onChange={e => setBody(e.target.value)} maxLength={1000} rows={3}
          placeholder="Share your thoughts (optional)"
          style={{ width: '100%', background: 'var(--canvas-3)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 'var(--r-md)', color: 'var(--ink-1)', fontSize: 'var(--text-sm)', padding: '10px 12px', outline: 'none', resize: 'vertical', lineHeight: 1.6 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-4)' }}>{body.length}/1000</span>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            {review && (
              <button onClick={handleDelete} className="btn btn-ghost btn-sm" disabled={saving} style={{ color: 'var(--coral)' }}>
                <Trash2 size={13} /> Remove
              </button>
            )}
            <button onClick={handleSave} className="btn btn-gold btn-sm" disabled={saving || !rating}>
              {saving ? 'Saving...' : review ? 'Update review' : 'Save review'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}