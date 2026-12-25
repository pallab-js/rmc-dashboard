# RMC Plant Ops Dashboard

[![CI](https://github.com/pallab-js/rmc-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/pallab-js/rmc-dashboard/actions/workflows/ci.yml)

Local-first, offline RBAC dashboard for managing operations of a modern automated RMC
(ready-mix concrete) batching plant — seeded with demo data for a plant near **Pasighat,
East Siang district, Arunachal Pradesh**.

MIT licensed. No backend, no network at runtime: all data lives in your browser
(IndexedDB via Dexie).

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Recharts · Dexie (IndexedDB) · Zustand · React Router · Vitest

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # RBAC + seed tests
npm run build      # static offline build → dist/
npm run preview    # serve the built app
```

## Demo login

| Username   | Password    | Role          |
| ---------- | ----------- | ------------- |
| `admin`    | `admin123`  | Admin         |
| `manager`  | `manager123`| Plant Manager |
| `qc`       | `qc123`     | QC Inspector  |
| `operator` | `op123`     | Operator      |
| `viewer`   | `view123`   | Viewer        |

Passwords are seeded locally for demo purposes only — never use real credentials.

## Modules

- **Overview** — today's m³, dispatches, utilisation, fulfilment %, QC pass rate,
  inventory alerts; production trend, grade mix split, dispatch status, order intake vs delivered
- **Orders** — order book with status advancement (write roles)
- **Production** — batching line output and batch status
- **Dispatch** — transit-mixer fleet, delays, average transit time
- **Inventory** — stock vs reorder levels with supplier info
- **QC Lab** — slump/cube/temperature tests, pass rate, test logging (QC role)
- **Maintenance** — breakdowns, scheduled jobs, downtime
- **Admin** — demo users, row counts, one-click demo data reset (Admin only)

## RBAC

Permissions are a static map (`src/lib/permissions.ts`) driving both route guards and
navigation visibility:

| Permission area | admin | manager | qc | operator | viewer |
| --------------- | :---: | :-----: | :-: | :------: | :----: |
| read all        | ✅    | ✅      | ✅  | ✅       | ✅     |
| orders write    | ✅    | ✅      | —   | —        | —      |
| production write| ✅    | ✅      | —   | ✅       | —      |
| dispatch write  | ✅    | ✅      | —   | ✅       | —      |
| inventory write | ✅    | ✅      | —   | —        | —      |
| QC write        | ✅    | —       | ✅  | —        | —      |
| maintenance wr. | ✅    | ✅      | —   | —        | —      |
| admin area      | ✅    | —       | —   | —        | —      |

## Dark / light mode

Toggle in the header. Preference persists (`localStorage`), and the first visit honours
`prefers-color-scheme`. No flash on load.

## Offline

After `npm run build`, `dist/` is fully static — serve it from any static host or open
it via `npm run preview`. Zero runtime network calls.

## Reset demo data

Admin → **Reset demo data** re-seeds the Pasighat dataset deterministically
(monsoon-aware haulage, Siang-river aggregates, grades M20–M40, INR-era local suppliers).

## License

[MIT](./LICENSE)
