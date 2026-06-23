import { useState, useEffect } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { getStreamSources } from '../../lib/api'

export default function VideoPlayer({ type, tmdbId, season, episode, title }) {
  const [sources, setSources]   = useState([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [key, setKey]           = useState(0) // changing key remounts the iframe

  useEffect(() => {
    setLoading(true)
    setError(null)
    setActiveIdx(0)
    getStreamSources(type, tmdbId, season, episode)
      .then(d => { setSources(d.sources || []); setLoading(false) })
      .catch(() => { setError('Could not load stream sources'); setLoading(false) })
  }, [type, tmdbId, season, episode])

  if (loading) {
    return (
      <div style={{ aspectRatio: '16/9', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'var(--ink-3)', fontSize: 'var(--text-sm)' }}>
        <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.15)', borderTopColor: 'var(--gold-bright)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'block' }} />
        Loading player...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (error || !sources.length) {
    return (
      <div style={{ aspectRatio: '16/9', background: 'var(--canvas-2)', borderRadius: 'var(--r-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'var(--ink-3)' }}>
        <AlertCircle size={32} style={{ color: 'var(--coral)' }} />
        <p style={{ fontSize: 'var(--text-sm)' }}>Stream unavailable for this title</p>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-4)', maxWidth: 300, textAlign: 'center' }}>
          Try a different source, or check back later.
        </p>
      </div>
    )
  }

  const current = sources[activeIdx]

  return (
    <div>
      <div style={{ position: 'relative', aspectRatio: '16/9', background: '#000', borderRadius: 'var(--r-lg)', overflow: 'hidden', border: 'var(--border-subtle)' }}>
        <iframe
          key={`${current.url}-${key}`}
          src={current.url}
          title={`${title} - ${current.name}`}
          allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
          referrerPolicy="no-referrer"
        />
      </div>

      <div style={{ marginTop: 'var(--space-3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)' }}>Source:</span>
          {sources.map((s, i) => (
            <button key={s.name} onClick={() => { setActiveIdx(i); setKey(k => k + 1) }}
              style={{
                fontSize: 'var(--text-xs)', fontWeight: 500, padding: '4px 10px', borderRadius: 'var(--r-sm)',
                border: i === activeIdx ? '1px solid var(--gold-bright)' : 'var(--border-subtle)',
                background: i === activeIdx ? 'rgba(212,169,74,0.12)' : 'transparent',
                color: i === activeIdx ? 'var(--gold-bright)' : 'var(--ink-3)',
                transition: 'all 0.15s'
              }}>
              {s.name}
            </button>
          ))}
        </div>
        <button onClick={() => setKey(k => k + 1)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-xs)', color: 'var(--ink-3)', background: 'none', border: 'none' }}>
          <RefreshCw size={12} /> Reload player
        </button>
      </div>

      <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--ink-4)', lineHeight: 1.5 }}>
        Streams are sourced from public third-party embeds. If one source does not work, try another. An ad blocker improves the experience.
      </p>
    </div>
  )
}