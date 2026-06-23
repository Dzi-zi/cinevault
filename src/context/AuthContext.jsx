import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getMe, getWatchlist, addToWatchlist, removeFromWatchlist } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]           = useState(null)
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading]     = useState(true)

  // On first load: if a token is in localStorage, validate it and load user data
  useEffect(() => {
    const token = localStorage.getItem('cv_token')
    if (!token) { setLoading(false); return }
    getMe()
      .then(d => { setUser(d.user); return getWatchlist() })
      .then(d => setWatchlist(d.watchlist || []))
      .catch(() => localStorage.removeItem('cv_token'))
      .finally(() => setLoading(false))
  }, [])

  const loginUser = useCallback((token, userData) => {
    localStorage.setItem('cv_token', token)
    setUser(userData)
    getWatchlist().then(d => setWatchlist(d.watchlist || [])).catch(() => {})
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('cv_token')
    setUser(null)
    setWatchlist([])
  }, [])

  // Optimistic toggle: update UI immediately, then sync with server
  const toggleWatchlist = useCallback(async (item) => {
    const inList = watchlist.some(w => w.tmdbId === item.tmdbId)
    if (inList) {
      setWatchlist(prev => prev.filter(w => w.tmdbId !== item.tmdbId))
      try { await removeFromWatchlist(item.tmdbId) }
      catch { setWatchlist(prev => [...prev, item]) } // revert on failure
    } else {
      setWatchlist(prev => [item, ...prev])
      try {
        const d = await addToWatchlist(item)
        setWatchlist(d.watchlist)
      } catch {
        setWatchlist(prev => prev.filter(w => w.tmdbId !== item.tmdbId)) // revert on failure
      }
    }
  }, [watchlist])

  const isInWatchlist = useCallback(
    (tmdbId) => watchlist.some(w => w.tmdbId === tmdbId),
    [watchlist]
  )

  return (
    <AuthContext.Provider value={{ user, watchlist, loading, loginUser, logout, toggleWatchlist, isInWatchlist }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}