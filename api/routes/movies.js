const router = require('express').Router()
const axios = require('axios')
const NodeCache = require('node-cache')

const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 })

const tmdb = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  params: { api_key: process.env.TMDB_API_KEY, language: 'en-US' }
})

async function cached(key, fn) {
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const result = await fn()
  cache.set(key, result)
  return result
}

// GET /api/movies/trending
router.get('/trending', async (req, res) => {
  try {
    const data = await cached('trending', () =>
      tmdb.get('/trending/all/week').then(r => r.data)
    )
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Failed to fetch trending' })
  }
})

// GET /api/movies/search?q=&type=movie|tv|multi&page=
router.get('/search', async (req, res) => {
  const { q, type = 'multi', page = 1 } = req.query
  if (!q) return res.status(400).json({ error: 'Query required' })
  try {
    const data = await cached(`search:${type}:${q}:${page}`, () =>
      tmdb.get(`/search/${type}`, { params: { query: q, page } }).then(r => r.data)
    )
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Search failed' })
  }
})

// GET /api/movies/details/:type/:id
router.get('/details/:type/:id', async (req, res) => {
  const { type, id } = req.params
  if (!['movie', 'tv'].includes(type))
    return res.status(400).json({ error: 'Invalid type' })
  try {
    const data = await cached(`details:${type}:${id}`, async () => {
      const [details, credits, videos, similar] = await Promise.all([
        tmdb.get(`/${type}/${id}`, { params: { append_to_response: 'content_ratings' } }).then(r => r.data),
        tmdb.get(`/${type}/${id}/credits`).then(r => r.data),
        tmdb.get(`/${type}/${id}/videos`).then(r => r.data),
        tmdb.get(`/${type}/${id}/similar`).then(r => r.data),
      ])
      return { details, credits, videos, similar }
    })
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Failed to fetch details' })
  }
})

// GET /api/movies/discover?type=movie|tv&genre=&sort=&page=
router.get('/discover', async (req, res) => {
  const { type = 'movie', genre, sort = 'popularity.desc', page = 1 } = req.query
  const params = { sort_by: sort, page, include_adult: false }
  if (genre) params.with_genres = genre
  try {
    const data = await cached(`discover:${type}:${genre}:${sort}:${page}`, () =>
      tmdb.get(`/discover/${type}`, { params }).then(r => r.data)
    )
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Failed to discover' })
  }
})

// GET /api/movies/genres/:type
router.get('/genres/:type', async (req, res) => {
  const { type } = req.params
  try {
    const data = await cached(`genres:${type}`, () =>
      tmdb.get(`/genre/${type}/list`).then(r => r.data)
    )
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Failed to fetch genres' })
  }
})

// GET /api/movies/nowplaying
router.get('/nowplaying', async (req, res) => {
  try {
    const data = await cached('nowplaying', () =>
      tmdb.get('/movie/now_playing').then(r => r.data)
    )
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Failed to fetch now playing' })
  }
})

// GET /api/movies/toprated?type=movie|tv
router.get('/toprated', async (req, res) => {
  const { type = 'movie' } = req.query
  try {
    const data = await cached(`toprated:${type}`, () =>
      tmdb.get(`/${type}/top_rated`).then(r => r.data)
    )
    res.json(data)
  } catch {
    res.status(502).json({ error: 'Failed to fetch top rated' })
  }
})

// GET /api/movies/stream/:type/:id?season=&episode=
// Returns embed URLs from multiple providers — the frontend tries them in order
router.get('/stream/:type/:id', (req, res) => {
  const { type, id } = req.params
  const { season, episode } = req.query

  if (!['movie', 'tv'].includes(type))
    return res.status(400).json({ error: 'Invalid type' })

  let sources = []

  if (type === 'movie') {
  sources = [
    { name: 'Primary',    url: `https://vidsrc.to/embed/movie/${id}` },
    { name: 'Secondary',  url: `https://multiembed.mov/?video_id=${id}&tmdb=1` },
    { name: 'Tertiary',   url: `https://2embed.cc/embed/${id}` },
    { name: 'Quaternary', url: `https://vidsrc.xyz/embed/movie/${id}` },
  ]
} else {
  const s = season || 1
  const e = episode || 1
  sources = [
    { name: 'Primary',    url: `https://vidsrc.to/embed/tv/${id}/${s}/${e}` },
    { name: 'Secondary',  url: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
    { name: 'Tertiary',   url: `https://2embed.cc/embedtv/${id}&s=${s}&e=${e}` },
    { name: 'Quaternary', url: `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}` },
  ]
}

  res.json({ sources })
})

module.exports = router