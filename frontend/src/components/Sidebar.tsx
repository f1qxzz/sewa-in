import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, Tags, Package, ClipboardList, Undo2, DollarSign, Wrench, LogOut, Building2 } from 'lucide-react'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customers', label: 'Pelanggan', icon: Users },
  { to: '/categories', label: 'Kategori', icon: Tags },
  { to: '/items', label: 'Barang', icon: Package },
  { to: '/rentals', label: 'Penyewaan', icon: ClipboardList },
  { to: '/returns', label: 'Pengembalian', icon: Undo2 },
  { to: '/payments', label: 'Pembayaran', icon: DollarSign },
  { to: '/maintenance', label: 'Perawatan', icon: Wrench },
]

export default function Sidebar({ onLogout }: { onLogout: () => void }) {
  const location = useLocation()

  return (
    <aside className="hidden lg:fixed top-0 left-0 lg:flex lg:flex-col w-64 h-screen bg-gradient-to-b from-[#2A1F18] via-[#3B2A1E] to-[#4A3528] text-white shadow-2xl shadow-black/20 z-40">
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#A96F44] via-[#D6B477] to-[#F2ECB6]" />

      {/* Brand */}
      <div className="relative flex items-center gap-3 px-5 py-7 border-b border-white/[0.06]">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-lg shadow-[#A96F44]/20 ring-1 ring-white/10">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white/90">Rental Manager</h1>
          <p className="text-[11px] text-white/40 font-medium tracking-wide">Sistem Manajemen Rental</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.to)
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                isActive ? 'text-white' : 'text-white/40 hover:text-white/80'
              }`}
            >
              {isActive && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/[0.1] to-white/[0.04] border border-white/[0.08] shadow-sm" />
              )}
              <div className="relative flex items-center gap-3 w-full">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-br from-[#A96F44] to-[#D6B477] shadow-lg shadow-[#A96F44]/20'
                    : 'bg-white/[0.04] group-hover:bg-white/[0.08]'
                }`}>
                  <item.icon className={`w-[18px] h-[18px] transition-all duration-300 ${
                    isActive ? 'text-white scale-110' : 'text-white/50 group-hover:text-white/80 group-hover:scale-105'
                  }`} />
                </div>
                <span className="flex-1 tracking-wide">{item.label}</span>
                {isActive && (
                  <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#A96F44] to-[#D6B477] shadow-sm shadow-[#A96F44]/30" />
                )}
              </div>
            </NavLink>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/[0.06]">
        <button onClick={onLogout}
          className="group flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white/80 hover:bg-white/[0.05] transition-all duration-200">
          <div className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center group-hover:bg-white/[0.08] transition-all">
            <LogOut className="w-[18px] h-[18px] text-white/50 group-hover:text-white/80" />
          </div>
          <span className="tracking-wide">Keluar</span>
        </button>
      </div>
    </aside>
  )
}
