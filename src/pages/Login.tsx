import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../stores/auth'
import { DEMO_USERS } from '../lib/seed'
import { ROLE_LABELS } from '../lib/permissions'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = useAuth(s => s.login)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/'

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const u = DEMO_USERS.find(x => x.username === username.trim() && x.password === password)
    if (!u) return setError('Invalid username or password')
    const { password: _pw, ...safe } = u
    login(safe)
    navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div>
          <h1 className="text-lg font-bold">RMC Plant Ops</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Pasighat batching plant · sign in</p>
        </div>
        <label className="block text-sm">
          Username
          <input className="input mt-1" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
        </label>
        <label className="block text-sm">
          Password
          <input className="input mt-1" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" type="submit">Sign in</button>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          <div className="mb-1 font-medium">Demo accounts</div>
          {DEMO_USERS.map(u => (
            <button
              key={u.username}
              type="button"
              className="mr-2 underline hover:text-sky-600"
              onClick={() => { setUsername(u.username); setPassword(u.password) }}
            >
              {u.username} ({ROLE_LABELS[u.role]})
            </button>
          ))}
        </div>
      </form>
    </div>
  )
}
