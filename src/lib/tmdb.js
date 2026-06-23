const BASE = 'https://image.tmdb.org/t/p'

export const img = {
  poster:   (path, size = 'w342')  => path ? `${BASE}/${size}${path}` : null,
  backdrop: (path, size = 'w1280') => path ? `${BASE}/${size}${path}` : null,
  profile:  (path, size = 'w185')  => path ? `${BASE}/${size}${path}` : null,
  original: (path)                  => path ? `${BASE}/original${path}` : null,
}

export function getYear(dateStr) {
  return dateStr ? dateStr.slice(0, 4) : ''
}

export function getTitle(item) {
  return item.title || item.name || 'Untitled'
}

export function getMediaType(item) {
  if (item.media_type === 'movie' || item.media_type === 'tv') return item.media_type
  if (item.first_air_date) return 'tv'
  if (item.release_date) return 'movie'
  if (item.title) return 'movie'
  if (item.name) return 'tv'
  return 'movie'
}

export function formatRuntime(mins) {
  if (!mins) return null
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function formatMoney(n) {
  if (!n) return null
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `$${Math.round(n / 1e6)}M`
  return `$${n.toLocaleString()}`
}

export function scoreColor(score) {
  if (score >= 7.5) return 'var(--teal)'
  if (score >= 5)   return 'var(--gold-bright)'
  return 'var(--coral)'
}