import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Search, X, Bookmark, LogOut, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Navbar({ onAuthOpen }) {
  const [scrolled, setScrolled]   = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery]         = useState('')
  const [menuOpen, setMenuOpen]   = useState(false)
  const inputRef  = useRef(null)
  const navigate  = useNavigate()
  const location  = useLocation()
  const { user, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50)
  }, [searchOpen])

  useEffect(() => { setSearchOpen(false); setMenuOpen(false) }, [location.pathname])

  function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    setSearchOpen(false)
    setQuery('')
  }

  return (
    <nav className={`nav${scrolled ? ' scrolled' : ''}`}>
      <div className="container" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>

        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', color: 'var(--gold-bright)', letterSpacing: '0.02em' }}>Cine</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', color: 'var(--ink-0)' }}>Vault</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
          {[{ to: '/', label: 'Discover' }, { to: '/movies', label: 'Movies' }, { to: '/shows', label: 'TV Shows' }].map(link => (
            <Link key={link.to} to={link.to} style={{
              fontSize: 'var(--text-sm)', fontWeight: 500,
              color: location.pathname === link.to ? 'var(--ink-0)' : 'var(--ink-3)',
              padding: '6px 12px', borderRadius: 'var(--r-md)',
              transition: 'color 0.15s'
            }}>{link.label}</Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0 }}>
          {searchOpen ? (
            <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search movies, shows..."
                style={{
                  background: 'var(--canvas-2)', border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 'var(--r-md)', color: 'var(--ink-1)',
                  fontSize: 'var(--text-sm)', padding: '7px 12px', outline: 'none', width: 220
                }}
              />
              <button type="button" className="btn btn-icon" onClick={() => setSearchOpen(false)}>
                <X size={16} />
              </button>
            </form>
          ) : (
            <button className="btn btn-icon" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search size={16} />
            </button>
          )}

          {user ? (
            <>
              <Link to="/watchlist" className="btn btn-icon" aria-label="Watchlist">
                <Bookmark size={16} />
              </Link>
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setMenuOpen(o => !o)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'var(--canvas-2)', border: 'var(--border-subtle)',
                    borderRadius: 'var(--r-md)', padding: '6px 12px 6px 8px',
                    color: 'var(--ink-1)', fontSize: 'var(--text-sm)', fontWeight: 500
                  }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--gold-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: 'var(--gold-bright)' }}>
                    {user.username[0].toUpperCase()}
                  </div>
                  {user.username}
                </button>
                {menuOpen && (
                  <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: 'var(--canvas-1)', border: 'var(--border-subtle)', borderRadius: 'var(--r-lg)', padding: 'var(--space-2)', minWidth: 160, zIndex: 300 }}>
                    <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)', color: 'var(--ink-2)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--canvas-2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <User size={14} /> Profile
                    </Link>
                    <Link to="/watchlist" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)', color: 'var(--ink-2)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--canvas-2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <Bookmark size={14} /> Watchlist
                    </Link>
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                    <button onClick={() => { logout(); setMenuOpen(false) }}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)', color: 'var(--coral)', background: 'none', border: 'none', width: '100%' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--canvas-2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button className="btn btn-gold btn-sm" onClick={() => onAuthOpen('login')}>
              Sign in
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}