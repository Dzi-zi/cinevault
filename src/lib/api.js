import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 12000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('cv_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  r => r.data,
  err => {
    const msg = err.response?.data?.error || err.message || 'Something went wrong'
    return Promise.reject(new Error(msg))
  }
)

export const getMovieTrending  = ()                   => api.get('/movies/trending')
export const searchMedia        = (q, type, page = 1) => api.get('/movies/search', { params: { q, type, page } })
export const getMediaDetails    = (type, id)           => api.get(`/movies/details/${type}/${id}`)
export const discoverMedia      = (params)             => api.get('/movies/discover', { params })
export const getGenres          = (type = 'movie')     => api.get(`/movies/genres/${type}`)
export const getStreamSources   = (type, id, s, e)    => api.get(`/movies/stream/${type}/${id}`, { params: { season: s, episode: e } })
export const getNowPlaying      = ()                   => api.get('/movies/nowplaying')
export const getTopRated        = (type = 'movie')     => api.get('/movies/toprated', { params: { type } })

export const register            = (data)   => api.post('/auth/register', data)
export const login               = (data)   => api.post('/auth/login', data)
export const getMe               = ()       => api.get('/auth/me')

export const getWatchlist        = ()       => api.get('/user/watchlist')
export const addToWatchlist      = (item)   => api.post('/user/watchlist', item)
export const removeFromWatchlist = (tmdbId) => api.delete(`/user/watchlist/${tmdbId}`)
export const getReviews          = ()       => api.get('/user/reviews')
export const saveReview          = (data)   => api.post('/user/reviews', data)
export const deleteReview        = (tmdbId) => api.delete(`/user/reviews/${tmdbId}`)

export default api