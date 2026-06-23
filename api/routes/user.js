const router = require('express').Router()
const User = require('../models/User')
const auth = require('../middleware/auth')
const connectDB = require('../middleware/db')

// GET /api/user/watchlist
router.get('/watchlist', auth, async (req, res) => {
  try {
    await connectDB()
    const user = await User.findById(req.user.id).select('watchlist')
    res.json({ watchlist: user.watchlist })
  } catch {
    res.status(500).json({ error: 'Failed to fetch watchlist' })
  }
})

// POST /api/user/watchlist
router.post('/watchlist', auth, async (req, res) => {
  try {
    await connectDB()
    const { tmdbId, title, poster, mediaType = 'movie' } = req.body
    if (!tmdbId || !title)
      return res.status(400).json({ error: 'tmdbId and title required' })

    const user = await User.findById(req.user.id)
    const exists = user.watchlist.some(w => w.tmdbId === tmdbId)
    if (exists) return res.status(409).json({ error: 'Already in watchlist' })

    user.watchlist.unshift({ tmdbId, title, poster, mediaType })
    await user.save()
    res.status(201).json({ watchlist: user.watchlist })
  } catch {
    res.status(500).json({ error: 'Failed to update watchlist' })
  }
})

// DELETE /api/user/watchlist/:tmdbId
router.delete('/watchlist/:tmdbId', auth, async (req, res) => {
  try {
    await connectDB()
    const tmdbId = parseInt(req.params.tmdbId)
    const user = await User.findById(req.user.id)
    user.watchlist = user.watchlist.filter(w => w.tmdbId !== tmdbId)
    await user.save()
    res.json({ watchlist: user.watchlist })
  } catch {
    res.status(500).json({ error: 'Failed to remove from watchlist' })
  }
})

// GET /api/user/reviews
router.get('/reviews', auth, async (req, res) => {
  try {
    await connectDB()
    const user = await User.findById(req.user.id).select('reviews')
    res.json({ reviews: user.reviews })
  } catch {
    res.status(500).json({ error: 'Failed to fetch reviews' })
  }
})

// POST /api/user/reviews — creates or updates
router.post('/reviews', auth, async (req, res) => {
  try {
    await connectDB()
    const { tmdbId, title, mediaType, rating, body } = req.body
    if (!tmdbId || !rating)
      return res.status(400).json({ error: 'tmdbId and rating required' })

    const user = await User.findById(req.user.id)
    const existingIdx = user.reviews.findIndex(r => r.tmdbId === tmdbId)
    if (existingIdx >= 0) {
      user.reviews[existingIdx].rating = rating
      user.reviews[existingIdx].body = body
    } else {
      user.reviews.push({ tmdbId, title, mediaType, rating, body })
    }
    await user.save()
    res.json({ reviews: user.reviews })
  } catch {
    res.status(500).json({ error: 'Failed to save review' })
  }
})

// DELETE /api/user/reviews/:tmdbId
router.delete('/reviews/:tmdbId', auth, async (req, res) => {
  try {
    await connectDB()
    const tmdbId = parseInt(req.params.tmdbId)
    const user = await User.findById(req.user.id)
    user.reviews = user.reviews.filter(r => r.tmdbId !== tmdbId)
    await user.save()
    res.json({ reviews: user.reviews })
  } catch {
    res.status(500).json({ error: 'Failed to delete review' })
  }
})

module.exports = router