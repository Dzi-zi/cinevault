import { useState } from 'react'
import { X, Eye, EyeOff } from 'lucide-react'
import { login, register } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function AuthModal({ mode = 'login', onClose }) {
  const [tab, setTab]       = useState(mode)
  const [form, setForm]     = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const { loginUser } = useAuth()

  function validate() {
    const e = {}
    if (tab === 'register') {
      if (!form.username || form.username.length < 3) e.username = 'At least 3 characters'
      if (!/^[a-zA-Z0-9_]+$/.test(form.username)) e.username = 'Letters, numbers, and underscores only'
    }
    if (!form.email || !form.email.includes('@')) e.email = 'Enter a valid email address'
    if (!form.password || form.password.length < 8) e.password = 'At least 8 characters'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const payload = tab === 'login'
        ? { email: form.email, password: form.password }
        : form
      const data = await (tab === 'login' ? login : register)(payload)
      loginUser(data.token, data.user)
      toast.success(tab === 'login' ? `Welcome back, ${data.user.username}` : 'Account created')
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: 'var(--ink-3)', display: 'flex' }}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', marginBottom: 'var(--space-6)', borderBottom: 'var(--border-subtle)' }}>
          {['login', 'register'].map(t => (
            <button key={t} onClick={() => { setTab(t); setErrors({}) }}
              style={{ flex: 1, padding: '10px 0', background: 'none', border: 'none', borderBottom: tab === t ? '2px solid var(--gold-bright)' : '2px solid transparent', color: tab === t ? 'var(--ink-0)' : 'var(--ink-3)', fontSize: 'var(--text-sm)', fontWeight: 500, transition: 'color 0.15s, border-color 0.15s', marginBottom: -1 }}>
              {t === 'login' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {tab === 'register' && (
            <div className="form-field">
              <label className="form-label">Username</label>
              <input className="input" type="text" placeholder="your_username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
              {errors.username && <span className="form-error">{errors.username}</span>}
            </div>
          )}
          <div className="form-field">
            <label className="form-label">Email</label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>
          <div className="form-field">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input className="input" type={showPwd ? 'text' : 'password'} placeholder="At least 8 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPwd(o => !o)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--ink-3)', display: 'flex' }}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>
          <button type="submit" className="btn btn-gold" style={{ width: '100%', marginTop: 4 }} disabled={loading}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 14, height: 14, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: 'var(--ink-6)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'block' }} />
                  {tab === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              : tab === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}