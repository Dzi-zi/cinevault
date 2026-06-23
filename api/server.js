const app = require('./index')
const connectDB = require('./middleware/db')

const PORT = process.env.PORT || 3001

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`CineVault API running on http://localhost:${PORT}`)
  })
}).catch(err => {
  console.error('DB connection failed:', err.message)
  process.exit(1)
})