import Dexie, { type Table } from 'dexie'
import type { Batch, Dispatch, InventoryItem, MaintenanceRecord, Order, QcTest, User } from '../types'

export class RmcDB extends Dexie {
  users!: Table<User, number>
  orders!: Table<Order, number>
  batches!: Table<Batch, number>
  dispatches!: Table<Dispatch, number>
  inventory!: Table<InventoryItem, number>
  qcTests!: Table<QcTest, number, Omit<QcTest, 'id'>>
  maintenance!: Table<MaintenanceRecord, number>

  constructor() {
    super('rmc-plant-ops')
    this.version(1).stores({
      users: '++id, username, role',
      orders: '++id, orderNo, status, customer',
      batches: '++id, batchNo, status, grade',
      dispatches: '++id, dispatchNo, status, vehicleNo',
      inventory: '++id, material, name',
      qcTests: '++id, batchId, testType, result',
      maintenance: '++id, asset, status, date',
    })
  }
}

export const db = new RmcDB()
