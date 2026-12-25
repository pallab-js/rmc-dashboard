import type { Batch, Dispatch, InventoryItem, MaintenanceRecord, Order, QcTest, User } from '../types'
import { db } from './db'

// Deterministic PRNG so seed data is reproducible across resets
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261225)
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]
const between = (min: number, max: number) => min + rand() * (max - min)
const intBetween = (min: number, max: number) => Math.round(between(min, max))

const CUSTOMERS = [
  { customer: 'Siang Infra Projects Pvt Ltd', site: 'Potin Bridge Site' },
  { customer: 'PASCO Builders', site: 'Pasighat Township' },
  { customer: 'East Siang PWD Division', site: 'Borapara Road' },
  { customer: 'Adi Construction Co.', site: 'Rumgang Colony' },
  { customer: 'NH-52 Upgradation JV', site: 'Mirem-Koyu Section' },
  { customer: 'Arunachal Housing Board', site: 'Gangning Hostel' },
  { customer: 'Tuting Hydro Contractors', site: 'Yingkiong Supply Yard' },
  { customer: 'Siang Valley Readymix', site: 'Bosra Godown' },
] as const

const GRADES = ['M20', 'M25', 'M30', 'M35', 'M40'] as const

const OPERATORS = ['Tomi Ruk', 'Kaling Darang', 'Mibom Taying', 'Yirang Lingi', 'Gumin Jonang']
const QC_STAFF = ['Dr. M. Dai', 'B. Tatin', 'N. Riba']
const DRIVERS = [
  { driver: 'Tajing Perme', vehicleNo: 'AR-24-0112' },
  { driver: 'Sonam Tsering', vehicleNo: 'AR-24-0348' },
  { driver: 'Kardak Jonak', vehicleNo: 'AR-25-0771' },
  { driver: 'Yongbing Mibang', vehicleNo: 'AR-24-0925' },
  { driver: 'Lombi Tatin', vehicleNo: 'AR-25-0166' },
  { driver: 'Rebi Ngupok', vehicleNo: 'AR-24-0503' },
] as const

const SUPPLIERS = ['Siang Stone Crushers', 'Bosra Sand & Gravel', 'Lakhimpur Cement Depot', 'Dibrugarh Admix Traders'] as const

const iso = (d: Date) => d.toISOString()
const daysAgo = (n: number, h = 9, m = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(h, m, 0, 0)
  return d
}

export const DEMO_USERS: User[] = [
  { id: 1, username: 'admin', password: 'admin123', name: 'Tenzin Norbu', role: 'admin' },
  { id: 2, username: 'manager', password: 'manager123', name: 'Yajit Pertin', role: 'manager' },
  { id: 3, username: 'qc', password: 'qc123', name: 'Dr. M. Dai', role: 'qc' },
  { id: 4, username: 'operator', password: 'op123', name: 'Tomi Ruk', role: 'operator' },
  { id: 5, username: 'viewer', password: 'view123', name: 'Guest Observer', role: 'viewer' },
]

function seedOrders(): Order[] {
  const orders: Order[] = []
  for (let i = 0; i < 40; i++) {
    const c = pick(CUSTOMERS)
    const grade = pick(GRADES)
    const volume = intBetween(20, 180)
    const created = daysAgo(intBetween(0, 30), intBetween(8, 16))
    const statusRoll = rand()
    const status: Order['status'] =
      statusRoll < 0.15 ? 'pending' :
      statusRoll < 0.35 ? 'scheduled' :
      statusRoll < 0.55 ? 'in-progress' :
      statusRoll < 0.93 ? 'delivered' : 'cancelled'
    const delivered = status === 'delivered' ? volume : status === 'in-progress' ? intBetween(1, volume - 1) : 0
    const required = new Date(created)
    required.setDate(required.getDate() + intBetween(2, 10))
    orders.push({
      id: i + 1,
      orderNo: `ORD-${String(1001 + i)}`,
      customer: c.customer,
      site: c.site,
      grade,
      volumeM3: volume,
      deliveredM3: delivered,
      status,
      createdAt: iso(created),
      requiredDate: iso(required),
    })
  }
  return orders
}

function seedBatches(orders: Order[]): Batch[] {
  const batches: Batch[] = []
  const activeOrders = orders.filter(o => o.status !== 'cancelled')
  for (let i = 0; i < 90; i++) {
    const o = pick(activeOrders)
    const statusRoll = rand()
    const status: Batch['status'] =
      statusRoll < 0.1 ? 'queued' :
      statusRoll < 0.25 ? 'mixing' :
      statusRoll < 0.92 ? 'dispatched' : 'rejected'
    const started = daysAgo(intBetween(0, 21), intBetween(6, 18), intBetween(0, 59))
    batches.push({
      id: i + 1,
      batchNo: `BATCH-${String(5001 + i)}`,
      orderId: o.id,
      grade: o.grade,
      volumeM3: intBetween(1, 6),
      status,
      plantLine: pick(['Line-1', 'Line-2']),
      startedAt: iso(started),
      operator: pick(OPERATORS),
    })
  }
  return batches
}

function seedDispatches(batches: Batch[]): Dispatch[] {
  const dispatches: Dispatch[] = []
  const dispatched = batches.filter(b => b.status === 'dispatched')
  for (let i = 0; i < Math.min(dispatched.length, 70); i++) {
    const b = dispatched[i]
    const dv = pick(DRIVERS)
    const statusRoll = rand()
    const status: Dispatch['status'] =
      statusRoll < 0.08 ? 'loading' :
      statusRoll < 0.25 ? 'in-transit' :
      statusRoll < 0.9 ? 'delivered' : 'delayed'
    const departed = new Date(b.startedAt)
    departed.setMinutes(departed.getMinutes() + intBetween(30, 90))
    const deliveredAt = status === 'delivered' ? new Date(departed.getTime() + intBetween(45, 180) * 60000) : undefined
    dispatches.push({
      id: i + 1,
      dispatchNo: `DSP-${String(7001 + i)}`,
      batchId: b.id,
      vehicleNo: dv.vehicleNo,
      driver: dv.driver,
      site: pick(CUSTOMERS).site,
      volumeM3: b.volumeM3,
      status,
      departedAt: iso(departed),
      deliveredAt: deliveredAt ? iso(deliveredAt) : undefined,
    })
  }
  return dispatches
}

function seedInventory(): InventoryItem[] {
  const items: Array<Omit<InventoryItem, 'id' | 'updatedAt'>> = [
    { material: 'cement', name: 'OPC 53-Grade Cement', stockQty: intBetween(80, 420), unit: 'bags', reorderLevel: 150, supplier: SUPPLIERS[2] },
    { material: 'fly-ash', name: 'Class F Fly Ash', stockQty: intBetween(5, 60), unit: 'tons', reorderLevel: 20, supplier: SUPPLIERS[2] },
    { material: 'aggregates', name: '20mm Siang Basalt Aggregate', stockQty: intBetween(40, 320), unit: 'tons', reorderLevel: 80, supplier: SUPPLIERS[0] },
    { material: 'aggregates', name: '10mm Siang Basalt Aggregate', stockQty: intBetween(30, 260), unit: 'tons', reorderLevel: 70, supplier: SUPPLIERS[0] },
    { material: 'sand', name: 'Siang River Manufactured Sand', stockQty: intBetween(25, 200), unit: 'tons', reorderLevel: 60, supplier: SUPPLIERS[1] },
    { material: 'water', name: 'Process Water', stockQty: intBetween(5, 40), unit: 'kL', reorderLevel: 10, supplier: 'Plant Borewell' },
    { material: 'admixture', name: 'Superplasticiser SNF', stockQty: intBetween(1, 24), unit: 'drums', reorderLevel: 6, supplier: SUPPLIERS[3] },
  ]
  return items.map((it, i) => ({ ...it, id: i + 1, updatedAt: iso(daysAgo(intBetween(0, 3))) }))
}

function seedQc(batches: Batch[]): QcTest[] {
  const tests: QcTest[] = []
  let id = 1
  for (const b of batches) {
    if (b.status === 'queued') continue
    // slump: 75–150 mm target for pumped RMC
    if (rand() < 0.8) {
      const v = intBetween(60, 165)
      tests.push({
        id: id++, batchId: b.id, testType: 'slump', value: v, unit: 'mm',
        result: v >= 75 && v <= 150 ? 'pass' : 'fail',
        testedBy: pick(QC_STAFF), testedAt: iso(new Date(b.startedAt)),
      })
    }
    // cube strength at 7d/28d (simplified single value per batch)
    if (rand() < 0.6) {
      const target = b.grade === 'M20' ? 20 : b.grade === 'M25' ? 25 : b.grade === 'M30' ? 30 : b.grade === 'M35' ? 35 : 40
      const v = Number((target * between(0.82, 1.35)).toFixed(1))
      tests.push({
        id: id++, batchId: b.id, testType: 'cube', value: v, unit: 'MPa',
        result: v >= target ? 'pass' : 'fail',
        testedBy: pick(QC_STAFF), testedAt: iso(new Date(new Date(b.startedAt).getTime() + 7 * 864e5)),
        remarks: '7-day cube',
      })
    }
    if (rand() < 0.5) {
      const v = Number(between(24, 36).toFixed(1))
      tests.push({
        id: id++, batchId: b.id, testType: 'temperature', value: v, unit: '°C',
        result: v <= 35 ? 'pass' : 'fail',
        testedBy: pick(QC_STAFF), testedAt: iso(new Date(b.startedAt)),
      })
    }
  }
  return tests
}

function seedMaintenance(): MaintenanceRecord[] {
  const assets = ['Batching Plant Line-1', 'Batching Plant Line-2', 'Transit Mixer TM-03', 'Transit Mixer TM-05', 'Silo Vent Filter', 'Weigh Hopper', 'Conveyor Belt B-2', 'Generator 250kVA']
  const records: MaintenanceRecord[] = []
  for (let i = 0; i < 24; i++) {
    const typeRoll = rand()
    const type: MaintenanceRecord['type'] = typeRoll < 0.45 ? 'scheduled' : typeRoll < 0.85 ? 'breakdown' : 'calibration'
    const statusRoll = rand()
    const status: MaintenanceRecord['status'] = statusRoll < 0.2 ? 'planned' : statusRoll < 0.4 ? 'in-progress' : 'done'
    records.push({
      id: i + 1,
      asset: pick(assets),
      type,
      status,
      downtimeMins: type === 'breakdown' ? intBetween(20, 320) : intBetween(0, 90),
      assignedTo: pick(['Mech. Riba', 'Elec. Tatin', 'Tech. Jonang', 'O&M Team']),
      notes: pick([
        'Routine lubrication and belt inspection',
        'Load cell recalibration after monsoon silt',
        'Mixer blade wear replacement',
        'Hydraulic hose replacement on TM boom',
        'Silo aeration pad cleaning',
        'Emergency: bearing failure on conveyer head pulley',
      ]),
      date: iso(daysAgo(intBetween(0, 45))),
    })
  }
  return records
}

/** Wipe and reseed all demo data (Pasighat plant). */
export async function reseed(): Promise<void> {
  const orders = seedOrders()
  const batches = seedBatches(orders)
  await db.transaction('rw', [db.users, db.orders, db.batches, db.dispatches, db.inventory, db.qcTests, db.maintenance], async () => {
    await Promise.all([
      db.users.clear(), db.orders.clear(), db.batches.clear(), db.dispatches.clear(),
      db.inventory.clear(), db.qcTests.clear(), db.maintenance.clear(),
    ])
    await db.users.bulkAdd(DEMO_USERS)
    await db.orders.bulkAdd(orders)
    await db.batches.bulkAdd(batches)
    await db.dispatches.bulkAdd(seedDispatches(batches))
    await db.inventory.bulkAdd(seedInventory())
    await db.qcTests.bulkAdd(seedQc(batches))
    await db.maintenance.bulkAdd(seedMaintenance())
  })
}

/** Seed only if the DB is empty (first run). */
export async function ensureSeeded(): Promise<void> {
  const count = await db.users.count()
  if (count === 0) await reseed()
}
