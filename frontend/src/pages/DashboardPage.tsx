import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Package, Users, ClipboardList, DollarSign, TrendingUp, Clock, ArrowRight, Activity, Star, BarChart3, RefreshCw, Undo2, Plus, Wrench } from 'lucide-react'
import { api } from '../lib/api'
import { formatCurrency, formatDate } from '../lib/utils'
import StatusBadge from '../components/StatusBadge'

interface Stats { totalItems: number; availableItems: number; rentedItems: number; maintenanceItems: number; totalCustomers: number; activeRentals: number; totalRentals: number; totalRevenue: number; revenueThisMonth: number }
interface Rental { id: string; orderNumber: string; customer: { name: string }; startDate: string; endDate: string; status: string; totalAmount: number; paidAmount?: number }
interface RevenueItem { month: string; revenue: number }

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentRentals, setRecentRentals] = useState<Rental[]>([])
  const [popularItems, setPopularItems] = useState<any[]>([])
  const [revenueData, setRevenueData] = useState<RevenueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = () => {
    setLoading(true)
    setError('')
    Promise.all([
      api.getDashboard().then(setStats),
      api.getRentals().then(r => setRecentRentals(r.slice(0, 5))),
      api.getPopularItems().then(setPopularItems).catch(() => {}),
      api.getRevenue().then(setRevenueData).catch(() => {}),
    ]).catch((err) => {
      console.error('Dashboard load error:', err)
      setError('Gagal memuat data. Pastikan server backend berjalan.')
    }).finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-10">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-[#D6B477]/30" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#A96F44] animate-spin" />
      </div>
      <p className="text-sm text-[#7A6A5C]">Memuat dashboard...</p>
    </div>
  )

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-[#F2ECB6]/60 flex items-center justify-center">
        <BarChart3 className="w-8 h-8 text-[#A96F44]" />
      </div>
      <p className="text-sm font-medium text-[#3B2A1E]">{error}</p>
      <button onClick={loadData} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:shadow-lg hover:shadow-[#A96F44]/25 transition-all duration-300 active:scale-95">
        Coba Lagi
      </button>
    </div>
  )

  if (!stats) return null

  const maxRevenue = Math.max(...revenueData.map(r => r.revenue), 1)
  const activeRentalsCount = recentRentals.filter(r => r.status === 'ACTIVE').length
  const totalDue = recentRentals.filter(r => r.status === 'ACTIVE').reduce((sum, r) => sum + r.totalAmount - (r.paidAmount || 0), 0)

  const cardVariants = [
    { icon: Package, label: 'Total Barang', value: String(stats.totalItems), sub: `${stats.availableItems} tersedia - ${stats.rentedItems} disewa` },
    { icon: Users, label: 'Pelanggan', value: String(stats.totalCustomers), sub: `${stats.activeRentals} sewa aktif` },
    { icon: ClipboardList, label: 'Total Sewa', value: String(stats.totalRentals), sub: `${activeRentalsCount} berjalan` },
    { icon: DollarSign, label: 'Pendapatan', value: formatCurrency(stats.revenueThisMonth), sub: `Total ${formatCurrency(stats.totalRevenue)}` },
  ]

  const quickActions = [
    { icon: Plus, label: 'Sewa Baru', path: '/rentals', desc: 'Buat transaksi sewa baru' },
    { icon: Undo2, label: 'Pengembalian', path: '/returns', desc: 'Proses pengembalian barang' },
    { icon: DollarSign, label: 'Pembayaran', path: '/payments', desc: 'Catat pembayaran masuk' },
    { icon: Wrench, label: 'Perawatan', path: '/maintenance', desc: 'Jadwalkan perawatan' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-bold text-gradient tracking-tight">Dashboard</h1>
          <p className="text-sm text-[#7A6A5C] mt-1.5">Ringkasan bisnis rental Anda</p>
        </div>
        <div className="flex items-center gap-3 text-sm animate-fade-in-delay-1">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass border border-[#D6B477]/20 text-[#A96F44] text-xs font-medium">
            <Activity className="w-3.5 h-3.5" />{stats.activeRentals} sewa aktif
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass border border-[#D6B477]/20 text-[#A96F44] text-xs font-medium">
            <Clock className="w-3.5 h-3.5" />{stats.maintenanceItems} perawatan
          </div>
          <button onClick={loadData} className="p-2.5 rounded-xl glass border border-[#D6B477]/20 text-[#7A6A5C] hover:text-[#A96F44] hover:border-[#A96F44]/30 transition-all duration-300 active:scale-90" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cardVariants.map((card, idx) => (
          <div key={card.label}
            className="glass rounded-2xl border border-[#D6B477]/20 p-6 shadow-sm card-hover animate-fade-in"
            style={{animationDelay: `${idx * 0.08}s`}}>
            <div className="flex items-start justify-between mb-4">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-md shadow-[#A96F44]/20 ring-1 ring-white/30">
                <card.icon className="w-5.5 h-5.5 text-white" />
              </div>
              <TrendingUp className="w-4 h-4 text-[#D6B477] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <p className="text-2xl font-bold text-[#3B2A1E] tracking-tight">{card.value}</p>
            <p className="text-xs text-[#7A6A5C] mt-1">{card.label}</p>
            <p className="text-[11px] text-[#A96F44]/70 mt-2 font-medium">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-[#D6B477]/20 p-6 shadow-sm animate-fade-in-delay-1">
        <h3 className="text-sm font-semibold text-[#3B2A1E] mb-5">Aksi Cepat</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button key={action.label} onClick={() => navigate(action.path)}
              className="group relative overflow-hidden rounded-xl p-5 text-left border border-[#D6B477]/20 bg-white/60 hover:bg-white transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-[#A96F44]/10 active:scale-[0.97]">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#A96F44]/5 to-[#D6B477]/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center mb-3 shadow-md shadow-[#A96F44]/15 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2">
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm font-semibold text-[#3B2A1E]">{action.label}</p>
                <p className="text-[11px] text-[#7A6A5C] mt-1">{action.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-fade-in-delay-2">
        <div className="lg:col-span-2 glass rounded-2xl border border-[#D6B477]/20 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold text-[#3B2A1E]">Pendapatan Bulanan</h3>
              <p className="text-[11px] text-[#7A6A5C] mt-0.5">Total pendapatan per bulan</p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#A96F44]/10 to-[#D6B477]/10 flex items-center justify-center">
              <DollarSign className="w-4.5 h-4.5 text-[#A96F44]" />
            </div>
          </div>
          {revenueData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-xs text-[#7A6A5C]">Belum ada data pendapatan</div>
          ) : (
            <div className="flex items-end gap-2 h-44">
              {revenueData.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group">
                  <span className="text-[10px] text-[#7A6A5C] font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 -mb-1">{formatCurrency(item.revenue)}</span>
                  <div
                    className="w-full min-h-[6px] rounded-lg bg-gradient-to-t from-[#A96F44] to-[#D6B477] hover:from-[#A96F44]/90 hover:to-[#D6B477]/80 transition-all duration-300 cursor-pointer relative overflow-hidden"
                    style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}>
                    <div className="absolute inset-0 bg-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-[10px] text-[#7A6A5C] font-medium whitespace-nowrap">{item.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass rounded-2xl border border-[#D6B477]/20 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-[#3B2A1E]">Barang Populer</h3>
              <p className="text-[11px] text-[#7A6A5C] mt-0.5">Paling sering disewa</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#A96F44]/10 to-[#D6B477]/10 flex items-center justify-center">
              <Star className="w-4 h-4 text-[#A96F44]" />
            </div>
          </div>
          {popularItems.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-xs text-[#7A6A5C]">Belum ada data</div>
          ) : (
            <div className="space-y-4">
              {popularItems.slice(0, 5).map((item: any, idx: number) => {
                const count = item.totalRented || 0
                const maxCount = Math.max(...popularItems.slice(0, 5).map((i: any) => i.totalRented || 0), 1)
                return (
                  <div key={idx} className="flex items-center gap-3 group animate-fade-in" style={{animationDelay: `${idx * 0.05}s`}}>
                    <span className="w-7 h-7 rounded-lg glass border border-[#D6B477]/20 flex items-center justify-center text-[11px] font-bold text-[#A96F44] shrink-0">
                      {(idx + 1).toString().padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#3B2A1E] truncate group-hover:text-[#A96F44] transition-colors">{item.name || item.item?.name || '\u2014'}</p>
                      <p className="text-[10px] text-[#7A6A5C] mt-0.5">{count}x disewa</p>
                    </div>
                    <div className="w-20 h-2 rounded-full bg-[#F2ECB6]/60 overflow-hidden shrink-0">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A96F44] to-[#D6B477] transition-all duration-500"
                        style={{width: `${Math.min(100, (count / maxCount) * 100)}%`}} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="glass rounded-2xl border border-[#D6B477]/20 p-6 shadow-sm animate-fade-in-delay-2">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-semibold text-[#3B2A1E]">Sewa Terbaru</h3>
            <p className="text-[11px] text-[#7A6A5C] mt-0.5">5 transaksi terakhir</p>
          </div>
          <button onClick={() => navigate('/rentals')} className="flex items-center gap-1.5 text-xs font-semibold text-[#A96F44] hover:text-[#D6B477] transition-colors group">
            Lihat Semua <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </button>
        </div>
        {recentRentals.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-xs text-[#7A6A5C]">Belum ada transaksi sewa</div>
        ) : (
          <div className="space-y-2.5">
            {recentRentals.map((rental) => (
              <div key={rental.id} className="flex items-center justify-between p-4 rounded-xl bg-white/60 hover:bg-white border border-transparent hover:border-[#D6B477]/20 transition-all duration-300 card-hover">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#A96F44]/15 to-[#D6B477]/15 flex items-center justify-center shrink-0">
                    <ClipboardList className="w-4.5 h-4.5 text-[#A96F44]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#3B2A1E] truncate">{rental.customer?.name || '\u2014'}</p>
                    <p className="text-[11px] text-[#7A6A5C] mt-0.5">{rental.orderNumber} &middot; {formatDate(rental.startDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className="text-xs font-semibold text-[#3B2A1E]">{formatCurrency(rental.totalAmount)}</span>
                  <StatusBadge status={rental.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
