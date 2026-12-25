import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Guard from './components/Guard'
import Layout from './components/Layout'
import Login from './pages/Login'
import Overview from './pages/Overview'
import Orders from './pages/Orders'
import Production from './pages/Production'
import Dispatch from './pages/Dispatch'
import Inventory from './pages/Inventory'
import QC from './pages/QC'
import Maintenance from './pages/Maintenance'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Guard><Layout /></Guard>}>
          <Route path="/" element={<Overview />} />
          <Route path="/orders" element={<Guard perm="orders:read"><Orders /></Guard>} />
          <Route path="/production" element={<Guard perm="production:read"><Production /></Guard>} />
          <Route path="/dispatch" element={<Guard perm="dispatch:read"><Dispatch /></Guard>} />
          <Route path="/inventory" element={<Guard perm="inventory:read"><Inventory /></Guard>} />
          <Route path="/qc" element={<Guard perm="qc:read"><QC /></Guard>} />
          <Route path="/maintenance" element={<Guard perm="maintenance:read"><Maintenance /></Guard>} />
          <Route path="/admin" element={<Guard perm="admin:manage"><Admin /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
