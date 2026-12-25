import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { DEMO_USERS, ensureSeeded, reseed } from './seed'

beforeEach(async () => {
  await reseed()
})

describe('Pasighat demo seed', () => {
  it('seeds 5 demo users with the expected roles', async () => {
    const users = await db.users.toArray()
    expect(users).toHaveLength(5)
    expect(users.map(u => u.username).sort()).toEqual(['admin', 'manager', 'operator', 'qc', 'viewer'])
    expect(users.find(u => u.username === 'admin')?.password).toBe('admin123')
  })

  it('creates a non-empty operational dataset', async () => {
    expect(await db.orders.count()).toBeGreaterThanOrEqual(40)
    expect(await db.batches.count()).toBeGreaterThanOrEqual(90)
    expect(await db.dispatches.count()).toBeGreaterThan(0)
    expect(await db.inventory.count()).toBeGreaterThanOrEqual(7)
    expect(await db.qcTests.count()).toBeGreaterThan(0)
    expect(await db.maintenance.count()).toBeGreaterThanOrEqual(20)
  })

  it('keeps batch volumes plausible for a batching plant', async () => {
    const batches = await db.batches.toArray()
    for (const b of batches) expect(b.volumeM3).toBeGreaterThanOrEqual(1)
    expect(Math.max(...batches.map(b => b.volumeM3))).toBeLessThanOrEqual(6)
  })

  it('reseed is idempotent (no duplicate rows)', async () => {
    const before = await db.orders.count()
    await reseed()
    expect(await db.orders.count()).toBe(before)
    expect(await db.users.count()).toBe(DEMO_USERS.length)
  })

  it('ensureSeeded does not wipe an existing database', async () => {
    await db.orders.update(1, { customer: 'Marker Customer' })
    await ensureSeeded()
    expect((await db.orders.get(1))?.customer).toBe('Marker Customer')
  })

  it('QC results are only pass or fail', async () => {
    const tests = await db.qcTests.toArray()
    expect(tests.length).toBeGreaterThan(0)
    for (const t of tests) expect(['pass', 'fail']).toContain(t.result)
  })
})
