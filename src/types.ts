export type Role = 'admin' | 'manager' | 'qc' | 'operator' | 'viewer'

export type Permission =
  | 'orders:read' | 'orders:write'
  | 'production:read' | 'production:write'
  | 'dispatch:read' | 'dispatch:write'
  | 'inventory:read' | 'inventory:write'
  | 'qc:read' | 'qc:write'
  | 'maintenance:read' | 'maintenance:write'
  | 'admin:manage'

export interface User {
  id: number
  username: string
  password: string // demo-only local seed, never sent anywhere
  name: string
  role: Role
}

export interface Order {
  id: number
  orderNo: string
  customer: string
  grade: string
  volumeM3: number
  deliveredM3: number
  status: 'pending' | 'scheduled' | 'in-progress' | 'delivered' | 'cancelled'
  site: string
  createdAt: string // ISO
  requiredDate: string
}

export interface Batch {
  id: number
  batchNo: string
  orderId?: number
  grade: string
  volumeM3: number
  status: 'queued' | 'mixing' | 'dispatched' | 'rejected'
  plantLine: string
  startedAt: string
  operator: string
}

export interface Dispatch {
  id: number
  dispatchNo: string
  batchId: number
  vehicleNo: string
  driver: string
  site: string
  volumeM3: number
  status: 'loading' | 'in-transit' | 'delivered' | 'delayed'
  departedAt: string
  deliveredAt?: string
}

export interface InventoryItem {
  id: number
  material: 'cement' | 'aggregates' | 'sand' | 'water' | 'admixture' | 'fly-ash'
  name: string
  stockQty: number
  unit: string
  reorderLevel: number
  supplier: string
  updatedAt: string
}

export interface QcTest {
  id: number
  batchId: number
  testType: 'slump' | 'cube' | 'temperature' | 'air-content'
  value: number
  unit: string
  result: 'pass' | 'fail'
  testedBy: string
  testedAt: string
  remarks?: string
}

export interface MaintenanceRecord {
  id: number
  asset: string
  type: 'scheduled' | 'breakdown' | 'calibration'
  status: 'planned' | 'in-progress' | 'done'
  downtimeMins: number
  assignedTo: string
  notes: string
  date: string
}
