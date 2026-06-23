import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/layout/Navbar'
import AuthModal from './components/ui/AuthModal'
import HomePage from './pages/HomePage'
import DetailPage from './pages/DetailPage'
import SearchPage from './pages/SearchPage'
import BrowsePage from './pages/BrowsePage'
import WatchlistPage from './pages/WatchlistPage'
import ProfilePage from './pages/ProfilePage'
import './styles/global.css'

function AppInner() {
  const [authModal, setAuthModal] = useState(null)

  return (
    <>
      <Navbar onAuthOpen={mode => setAuthModal(mode)} />
      {authModal && <AuthModal mode={authModal} onClose={() => setAuthModal(null)} />}

      <Routes>
        <Route path="/"          element={<HomePage />} />
        <Route path="/movie/:id" element={<DetailPage />} />
        <Route path="/tv/:id"    element={<DetailPage />} />
        <Route path="/search"    element={<SearchPage />} />
        <Route path="/movies"    element={<BrowsePage mediaType="movie" />} />
        <Route path="/shows"     element={<BrowsePage mediaType="tv" />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/profile"   element={<ProfilePage />} />
      </Routes>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 2800,
          style: {
            background: 'var(--canvas-1)',
            color: 'var(--ink-1)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 'var(--r-md)',
            fontSize: '13px',
            fontFamily: 'var(--font-body)',
          },
          success: { iconTheme: { primary: 'var(--gold-bright)', secondary: 'var(--canvas-1)' } },
          error:   { iconTheme: { primary: 'var(--coral)',       secondary: 'var(--canvas-1)' } },
        }}
      />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  )
}