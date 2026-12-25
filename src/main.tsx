import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ensureSeeded } from './lib/seed'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Seeded>
      <App />
    </Seeded>
  </StrictMode>,
)

function Seeded({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ensureSeeded().then(() => setReady(true)).catch(e => setError(String(e)))
  }, [])

  if (error) return <div className="p-6 text-red-600">Failed to initialise local database: {error}</div>
  if (!ready) return <div className="p-6 text-slate-500">Loading plant data…</div>
  return <>{children}</>
}
