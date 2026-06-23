const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

const authRoutes = require('./routes/auth')
const moviesRoutes = require('./routes/movies')
const userRoutes = require('./routes/user')

const app = express()

app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}))
app.use(express.json({ limit: '10kb' }))

app.use('/api/auth', authRoutes)
app.use('/api/movies', moviesRoutes)
app.use('/api/user', userRoutes)

app.get('/api/health', (req, res) => res.json({ status: 'ok', ts: Date.now() }))

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

module.exports = app