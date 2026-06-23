const router = require('express').Router()
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const auth = require('../middleware/auth')
const connectDB = require('../middleware/db')

function sign(user) {
  return jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  )
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    await connectDB()
    const { username, email, password } = req.body
    if (!username || !email || !password)
      return res.status(400).json({ error: 'All fields are required' })
    if (password.length < 8)
      return res.status(400).json({ error: 'Password must be at least 8 characters' })

    const exists = await User.findOne({ $or: [{ email }, { username }] })
    if (exists)
      return res.status(409).json({
        error: exists.email === email ? 'Email already registered' : 'Username taken'
      })

    const user = await User.create({ username, email, password })
    res.status(201).json({ token: sign(user), user: user.toPublic() })
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ error: 'Account already exists' })
    res.status(500).json({ error: 'Registration failed' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    await connectDB()
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password required' })

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ error: 'Incorrect email or password' })

    res.json({ token: sign(user), user: user.toPublic() })
  } catch {
    res.status(500).json({ error: 'Login failed' })
  }
})

// GET /api/auth/me  (requires token)
router.get('/me', auth, async (req, res) => {
  try {
    await connectDB()
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user: user.toPublic() })
  } catch {
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

module.exports = router