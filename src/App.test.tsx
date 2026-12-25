// @vitest-environment jsdom
import 'fake-indexeddb/auto'

// jsdom lacks these browser APIs (recharts + theme code need them)
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver
if (typeof globalThis.matchMedia !== 'function') {
  globalThis.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import App from './App'
import { ensureSeeded } from './lib/seed'
import { useAuth } from './stores/auth'

beforeAll(async () => {
  await ensureSeeded()
})

beforeEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
  useAuth.setState({ user: null })
})

function login(username: string, password: string) {
  fireEvent.change(screen.getByLabelText(/username/i), { target: { value: username } })
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
}

describe('app smoke: auth + RBAC navigation', () => {
  it('redirects unauthenticated visitors to the login page', async () => {
    render(<App />)
    expect(await screen.findByRole('button', { name: /sign in/i })).toBeTruthy()
  })

  it('rejects bad credentials', async () => {
    render(<App />)
    login('admin', 'wrong-password')
    expect(await screen.findByText(/invalid username or password/i)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /sign in/i })).toBeTruthy()
  })

  it('viewer logs in but never sees the Admin nav item', async () => {
    render(<App />)
    login('viewer', 'view123')
    expect(await screen.findByRole('heading', { name: /plant overview/i })).toBeTruthy()
    expect(await screen.findByRole('link', { name: 'Orders' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull()
  })

  it('admin sees the Admin nav item', async () => {
    render(<App />)
    login('admin', 'admin123')
    expect(await screen.findByRole('heading', { name: /plant overview/i })).toBeTruthy()
    expect(await screen.findByRole('link', { name: 'Admin' })).toBeTruthy()
  })

  it('viewer navigating directly to /admin is redirected to the overview', async () => {
    useAuth.setState({
      user: { id: 5, username: 'viewer', name: 'Guest Observer', role: 'viewer' },
    })
    window.history.pushState({}, '', '/admin')
    render(<App />)
    expect(await screen.findByRole('heading', { name: /plant overview/i })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /^admin$/i })).toBeNull()
  })

  it('qc role sees QC Lab but not Admin', async () => {
    render(<App />)
    login('qc', 'qc123')
    expect(await screen.findByRole('link', { name: 'QC Lab' })).toBeTruthy()
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull())
  })
})
