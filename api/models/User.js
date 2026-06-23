const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const watchlistItemSchema = new mongoose.Schema({
  tmdbId: { type: Number, required: true },
  title: String,
  poster: String,
  mediaType: { type: String, enum: ['movie', 'tv'], default: 'movie' },
  addedAt: { type: Date, default: Date.now }
}, { _id: false })

const reviewSchema = new mongoose.Schema({
  tmdbId: { type: Number, required: true },
  title: String,
  mediaType: String,
  rating: { type: Number, min: 1, max: 5, required: true },
  body: { type: String, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now }
}, { _id: true })

const userSchema = new mongoose.Schema({
  username: {
    type: String, required: true, unique: true,
    trim: true, minlength: 3, maxlength: 24,
    match: /^[a-zA-Z0-9_]+$/
  },
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true
  },
  password: { type: String, required: true, minlength: 8 },
  avatar: { type: String, default: null },
  watchlist: [watchlistItemSchema],
  reviews: [reviewSchema],
  createdAt: { type: Date, default: Date.now }
})

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Method to compare passwords
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

// Method to return user data safe to send to the client
userSchema.methods.toPublic = function () {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    avatar: this.avatar,
    watchlistCount: this.watchlist.length,
    reviewCount: this.reviews.length,
    createdAt: this.createdAt
  }
}

module.exports = mongoose.models.User || mongoose.model('User', userSchema)