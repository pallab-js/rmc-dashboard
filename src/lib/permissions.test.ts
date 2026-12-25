import { describe, expect, it } from 'vitest'
import { ROLE_PERMISSIONS, ROLE_LABELS, ROUTE_PERMISSIONS, can } from './permissions'
import type { Role } from '../types'

const ROLES: Role[] = ['admin', 'manager', 'qc', 'operator', 'viewer']

describe('RBAC permission map', () => {
  it('every role has a label and at least read access', () => {
    for (const r of ROLES) {
      expect(ROLE_LABELS[r]).toBeTruthy()
      expect(ROLE_PERMISSIONS[r].length).toBeGreaterThan(0)
    }
  })

  it('only admin can manage the admin area', () => {
    for (const r of ROLES) {
      expect(can(r, 'admin:manage')).toBe(r === 'admin')
    }
  })

  it('viewer is strictly read-only', () => {
    for (const p of ROLE_PERMISSIONS.viewer) expect(p.endsWith(':read')).toBe(true)
  })

  it('qc writes only QC data', () => {
    expect(can('qc', 'qc:write')).toBe(true)
    expect(can('qc', 'orders:write')).toBe(false)
    expect(can('qc', 'production:write')).toBe(false)
    expect(can('qc', 'inventory:write')).toBe(false)
  })

  it('operator writes production and dispatch only', () => {
    expect(can('operator', 'production:write')).toBe(true)
    expect(can('operator', 'dispatch:write')).toBe(true)
    expect(can('operator', 'orders:write')).toBe(false)
    expect(can('operator', 'qc:write')).toBe(false)
    expect(can('operator', 'maintenance:write')).toBe(false)
  })

  it('manager can run operations but not admin', () => {
    expect(can('manager', 'orders:write')).toBe(true)
    expect(can('manager', 'maintenance:write')).toBe(true)
    expect(can('manager', 'admin:manage')).toBe(false)
  })

  it('admin holds every permission', () => {
    const all = new Set(Object.values(ROLE_PERMISSIONS).flat())
    for (const p of all) expect(can('admin', p)).toBe(true)
  })

  it('every guarded route requires a known permission', () => {
    const all = new Set(Object.values(ROLE_PERMISSIONS).flat())
    for (const perm of Object.values(ROUTE_PERMISSIONS)) expect(all.has(perm)).toBe(true)
  })
})
