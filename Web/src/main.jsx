import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './loginpage/index.css'
import Login from './loginpage/Login.jsx'
import AdminDashboard from './CNK/DSDC.jsx'
import DuyetDangKy from './CNK/DuyetDangKy.jsx'
import UserDashboard from './KhoaKhac/User.jsx'

export default function RootApp() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/review" element={<DuyetDangKy />} />
      <Route path="/user" element={<UserDashboard />} />
    </Routes>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <RootApp />
    </BrowserRouter>
  </StrictMode>,
)
