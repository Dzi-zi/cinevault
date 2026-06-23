import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { BookmarkPlus, BookmarkCheck, Star, Clock, Calendar, TrendingUp, ChevronDown } from 'lucide-react'
import { getMediaDetails } from '../lib/api'
import { img, getTitle, getYear, formatRuntime, formatMoney, scoreColor } from '../lib/tmdb'
import { useAuth } from '../context/AuthContext'
import VideoPlayer from '../components/ui/VideoPlayer'
import MovieGrid from '../components/ui/MovieGrid'
import ReviewPanel from '../components/ui/ReviewPanel'
import toast from 'react-hot-toast'

export default function DetailPage() {
  const { id } = useParams()
  const type = window.location.pathname.startsWith('/tv') ? 'tv' : 'movie'
  console.log('DetailPage params:', type, id)
  const navigate      = useNavigate()
  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [season, setSeason]     = useState(1)
  const [episode, setEpisode]   = useState(1)
  const [showPlayer, setShowPlayer] = useState(false)
  const { user, isInWatchlist, toggleWatchlist } = useAuth()

  useEffect(() => {
    setLoading(true)
    setShowPlayer(false)
    setSeason(1); setEpisode(1)
    window.scrollTo(0, 0)
    getMediaDetails(type, id)
      .then(setData)
      .catch((err) => {
  console.error('DetailPage fetch failed:', err)
  alert('Detail error: ' + err.message)
})
      .finally(() => setLoading(false))
  }, [type, id])

  if (loading || !data) {
    return (
      <main style={{ paddingTop: 60 }}>
        <div style={{ height: 400, background: 'var(--canvas-1)' }} className="skeleton" />
        <div className="container" style={{ paddingTop: 'var(--space-6)' }}>
          <div className="skeleton" style={{ height: 36, width: '40%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 14, width: '90%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 14, width: '75%' }} />
        </div>
      </main>
    )
  }

  const { details, credits, videos, similar } = data
  const title   = getTitle(details)
  const year    = getYear(details.release_date || details.first_air_date)
  const runtime = formatRuntime(details.runtime)
  const budget  = formatMoney(details.budget)
  const revenue = formatMoney(details.revenue)
  const cast    = credits.cast?.slice(0, 16) || []
  const inList  = isInWatchlist(details.id)
  const seasons = details.seasons?.filter(s => s.season_number > 0) || []

  async function handleWatchlist() {
    if (!user) { toast.error('Sign in to save to your watchlist'); return }
    await toggleWatchlist({ tmdbId: details.id, title, poster: details.poster_path, mediaType: type })
    toast.success(inList ? 'Removed from watchlist' : 'Added to watchlist')
  }

  return (
    <main style={{ paddingTop: 60 }}>
      {/* Backdrop */}
      <div style={{ position: 'relative', height: 380, overflow: 'hidden' }}>
        {details.backdrop_path && (
          <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${img.backdrop(details.backdrop_path)})`, backgroundSize: 'cover', backgroundPosition: 'center top' }} />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--canvas-0) 0%, rgba(11,11,15,0.5) 100%)' }} />
      </div>

      <div className="container" style={{ marginTop: -160, position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {details.poster_path && (
            <img src={img.poster(details.poster_path, 'w342')} alt={title}
              style={{ width: 200, flexShrink: 0, borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)', boxShadow: '0 24px 48px rgba(0,0,0,0.5)' }} />
          )}

          <div style={{ flex: 1, minWidth: 280, paddingTop: 80 }}>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
              <span className="tag">{type === 'tv' ? 'TV Series' : 'Film'}</span>
              {details.genres?.map(g => <span key={g.id} className="badge">{g.name}</span>)}
            </div>

            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 400, color: 'var(--ink-0)', lineHeight: 1.15, marginBottom: 'var(--space-3)' }}>
              {title}
            </h1>

            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
              {details.vote_average > 0 && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: scoreColor(details.vote_average), fontWeight: 600, fontSize: 'var(--text-md)' }}>
                  <Star size={15} fill="currentColor" /> {details.vote_average.toFixed(1)}
                  <span style={{ color: 'var(--ink-3)', fontSize: 'var(--text-xs)', fontWeight: 400 }}>/ 10</span>
                </span>
              )}
              {year    && <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--ink-3)', fontSize: 'var(--text-sm)' }}><Calendar size={14} />{year}</span>}
              {runtime && <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--ink-3)', fontSize: 'var(--text-sm)' }}><Clock size={14} />{runtime}</span>}
            </div>

            {details.overview && (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-2)', lineHeight: 1.7, marginBottom: 'var(--space-5)', maxWidth: 600 }}>
                {details.overview}
              </p>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <button className="btn btn-gold btn-lg" onClick={() => { setShowPlayer(true); setTimeout(() => document.getElementById('player')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100) }}>
                Watch now
              </button>
              <button className="btn btn-ghost btn-lg" onClick={handleWatchlist}>
                {inList ? <><BookmarkCheck size={16} /> In watchlist</> : <><BookmarkPlus size={16} /> Add to watchlist</>}
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        {(budget || revenue || details.vote_count) && (
          <div style={{ display: 'flex', gap: 'var(--space-5)', marginTop: 'var(--space-6)', padding: 'var(--space-5)', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', border: 'var(--border-subtle)', flexWrap: 'wrap' }}>
            {budget                    && <Stat label="Budget"      value={budget} />}
            {revenue                   && <Stat label="Box office"  value={revenue} />}
            {details.vote_count        && <Stat label="Votes"       value={details.vote_count.toLocaleString()} />}
            {details.number_of_seasons && <Stat label="Seasons"     value={details.number_of_seasons} />}
            {details.number_of_episodes && <Stat label="Episodes"   value={details.number_of_episodes} />}
          </div>
        )}

        {/* TV episode selector */}
        {type === 'tv' && seasons.length > 0 && (
          <div style={{ marginTop: 'var(--space-6)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--ink-0)', marginBottom: 'var(--space-3)' }}>Episodes</h2>
            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              {[
                { label: 'Season', value: season, onChange: e => { setSeason(Number(e.target.value)); setEpisode(1) }, options: seasons.map(s => ({ value: s.season_number, label: `Season ${s.season_number}` })) },
                { label: 'Episode', value: episode, onChange: e => setEpisode(Number(e.target.value)), options: Array.from({ length: seasons.find(s => s.season_number === season)?.episode_count || 12 }).map((_, i) => ({ value: i + 1, label: `Episode ${i + 1}` })) }
              ].map(sel => (
                <div key={sel.label} style={{ position: 'relative' }}>
                  <select value={sel.value} onChange={sel.onChange}
                    style={{ appearance: 'none', background: 'var(--canvas-2)', border: 'var(--border-subtle)', borderRadius: 'var(--r-md)', color: 'var(--ink-1)', fontSize: 'var(--text-sm)', padding: '8px 36px 8px 14px', outline: 'none', cursor: 'pointer' }}>
                    {sel.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <ChevronDown size={14} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)', pointerEvents: 'none' }} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Player */}
        {showPlayer && (
          <div id="player" style={{ marginTop: 'var(--space-6)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--ink-0)', marginBottom: 'var(--space-4)' }}>
              {type === 'tv' ? `Season ${season} — Episode ${episode}` : 'Stream'}
            </h2>
            <VideoPlayer type={type} tmdbId={id} season={season} episode={episode} title={title} />
          </div>
        )}

        {/* Cast */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'none' }}>
  {cast.map(a => (
    <div key={a.id} style={{ flexShrink: 0, textAlign: 'center', width: 90 }}>
      {a.profile_path ? (
        <img
          src={img.profile(a.profile_path)}
          alt={a.name}
          style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto 8px', objectFit: 'cover', border: 'var(--border-subtle)', display: 'block' }}
        />
      ) : (
        <div style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto 8px', background: 'var(--canvas-3)', border: 'var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-3)', fontSize: 'var(--text-sm)', fontWeight: 500 }}>
          {a.name[0]}
        </div>
      )}
      <p style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink-1)', marginBottom: 2 }}>{a.name}</p>
      <p style={{ fontSize: 10, color: 'var(--ink-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 85 }}>{a.character}</p>
    </div>
  ))}
</div>

        <div style={{ marginTop: 'var(--space-7)' }}>
          <ReviewPanel tmdbId={parseInt(id)} title={title} mediaType={type} />
        </div>

        {similar.results?.length > 0 && (
          <div style={{ marginTop: 'var(--space-7)', paddingBottom: 'var(--space-8)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--ink-0)', marginBottom: 'var(--space-4)' }}>You may also like</h2>
            <MovieGrid items={similar.results.slice(0, 12)} />
          </div>
        )}
      </div>
    </main>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)', marginBottom: 3 }}>{label}</p>
      <p style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--ink-1)' }}>{value}</p>
    </div>
  )
}