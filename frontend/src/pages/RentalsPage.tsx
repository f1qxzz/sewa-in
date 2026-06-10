import { useEffect, useState } from 'react'
import { Plus, Search, X, CheckCircle, Eye, Calendar, User, DollarSign, Clock, RefreshCw, Filter, ClipboardList } from 'lucide-react'
import { api } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import Field from '../components/Field'
import { formatCurrency, formatDate, daysBetween } from '../lib/utils'
import { validateRental, type FieldErrors } from '../lib/validation'

interface Rental {
  id: string
  orderNumber: string
  customer: { id: string; name: string }
  startDate: string
  endDate: string
  status: string
  totalAmount: number
  paidAmount?: number
  notes?: string
  items?: { item: { id: string; name: string; dailyRate: number }; quantity: number; dailyRate: number }[]
}

interface Customer { id: string; name: string; phone: string }

interface Item { id: string; name: string; brand?: string; dailyRate: number }

export default function RentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [modal, setModal] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState('')
  const [selectedItems, setSelectedItems] = useState<{ itemId: string; quantity: number; dailyRate: number; name: string }[]>([])
  const [downPayment, setDownPayment] = useState('')
  const [discount, setDiscount] = useState('')
  const [saving, setSaving] = useState(false)
  const [detail, setDetail] = useState<Rental | null>(null)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.getRentals()
      setRentals(data)
    } catch {
      setError('Gagal memuat data penyewaan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filteredRentals = rentals.filter(r => {
    const matchStatus = !filterStatus || r.status === filterStatus
    const q = search.toLowerCase()
    const matchSearch = !q ||
      r.orderNumber?.toLowerCase().includes(q) ||
      r.customer?.name?.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const openAdd = async () => {
    setSelectedCustomer('')
    setStartDate(new Date().toISOString().slice(0, 10))
    setEndDate('')
    setSelectedItems([])
    setDownPayment('')
    setDiscount('')
    setSaving(false)
    setErrors({})
    try {
      const [c, i] = await Promise.all([api.getCustomers(), api.getItems({ status: 'AVAILABLE' })])
      setCustomers(c)
      setItems(i)
      setModal(true)
    } catch {
      setError('Gagal memuat data pelanggan atau barang')
    }
  }

  const addItem = (itemId: string) => {
    const item = items.find(i => i.id === itemId)
    if (!item || selectedItems.some(si => si.itemId === itemId)) return
    setSelectedItems([...selectedItems, { itemId: item.id, quantity: 1, dailyRate: Number(item.dailyRate), name: item.name }])
  }

  const removeItem = (itemId: string) => setSelectedItems(selectedItems.filter(si => si.itemId !== itemId))

  const updateQty = (itemId: string, qty: number) => setSelectedItems(selectedItems.map(si => si.itemId === itemId ? { ...si, quantity: Math.max(1, qty) } : si))

  const totalDays = startDate && endDate ? daysBetween(startDate, endDate) : 1
  const totalSewa = selectedItems.reduce((sum, si) => sum + si.dailyRate * si.quantity * totalDays, 0)

  const save = async () => {
    const errs = validateRental({ customerId: selectedCustomer, startDate, endDate, items: selectedItems })
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setSaving(true)
    try {
      await api.createRental({
        customerId: selectedCustomer,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        downPayment: downPayment ? Number(downPayment) : undefined,
        discount: discount ? Number(discount) : undefined,
        items: selectedItems.map(si => ({ itemId: si.itemId, quantity: si.quantity, dailyRate: si.dailyRate })),
      })
      setModal(false)
      load()
    } catch (e: any) {
      setError(e.message || 'Gagal menyimpan penyewaan')
    } finally {
      setSaving(false)
    }
  }

  const openDetail = async (rental: Rental) => {
    setDetail(rental)
    try {
      const full = await api.getRental(rental.id)
      setDetail(full)
    } catch {
      // detail tetap pakai data dari list
    }
  }

  const handleCancel = async (id: string) => {
    if (!confirm('Batalkan penyewaan ini?')) return
    try {
      await api.cancelRental(id)
      load()
      if (detail?.id === id) setDetail(null)
    } catch (e: any) {
      setError(e.message || 'Gagal membatalkan penyewaan')
    }
  }

  const totalCount = rentals.length
  const activeCount = rentals.filter(r => r.status === 'ACTIVE').length
  const completedCount = rentals.filter(r => r.status === 'COMPLETED').length
  const cancelledCount = rentals.filter(r => r.status === 'CANCELLED').length

  const filterTabs = [
    { label: 'Semua', value: '' },
    { label: 'Aktif', value: 'ACTIVE' },
    { label: 'Selesai', value: 'COMPLETED' },
    { label: 'Dibatalkan', value: 'CANCELLED' },
  ]

  const Shimmer = () => (
    <div className="rounded-2xl border border-[#D6B477]/20 bg-white/80 p-5 animate-pulse">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-lg bg-[#D6B477]/30" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-[#D6B477]/30 rounded w-1/3" />
          <div className="h-3 bg-[#F2ECB6]/50 rounded w-1/4" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="h-3 bg-[#F2ECB6]/50 rounded w-1/4" />
          <div className="h-4 bg-[#D6B477]/30 rounded w-2/3" />
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-[#F2ECB6]/50 rounded w-1/4" />
          <div className="h-4 bg-[#D6B477]/30 rounded w-2/3" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gradient tracking-tight">Penyewaan</h1>
          <p className="text-sm text-[#7A6A5C] mt-1">
            {totalCount > 0
              ? ' transaksi'
              : 'Kelola penyewaan barang'
            }
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="p-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 hover:bg-white text-[#7A6A5C] hover:text-[#A96F44] transition-all card-hover"
            title="Muat ulang"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#A96F44] hover:to-[#D6B477] shadow-lg shadow-[#A96F44]/30 transition-all card-hover"
          >
            <Plus className="w-4 h-4" />
            Sewa Baru
          </button>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari order atau pelanggan..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 backdrop-blur-sm text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-[#F2ECB6]/50 text-[#7A6A5C] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden sm:flex items-center gap-1 text-xs text-[#7A6A5C] font-medium">
          <Filter className="w-3.5 h-3.5" />
        </span>
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilterStatus(tab.value)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                filterStatus === tab.value
                  ? 'bg-[#A96F44] text-white shadow-md shadow-[#A96F44]/20'
                  : 'bg-white/60 text-[#7A6A5C] hover:bg-[#F2ECB6]/50 hover:text-[#A96F44] border border-[#D6B477]/20'
              }`}
            >
              {tab.label}
              {tab.value === 'ACTIVE' && activeCount > 0 && (
                <span className={`ml-0.5 text-[10px] ${filterStatus === tab.value ? 'text-white/80' : 'text-[#A96F44]'}`}>
                  {activeCount}
                </span>
              )}
              {tab.value === 'COMPLETED' && completedCount > 0 && (
                <span className={`ml-0.5 text-[10px] ${filterStatus === tab.value ? 'text-white/80' : 'text-[#A96F44]'}`}>
                  {completedCount}
                </span>
              )}
              {tab.value === 'CANCELLED' && cancelledCount > 0 && (
                <span className={`ml-0.5 text-[10px] ${filterStatus === tab.value ? 'text-white/80' : 'text-[#A96F44]'}`}>
                  {cancelledCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Transaksi', value: totalCount, icon: ClipboardList, color: 'from-[#A96F44] to-[#D6B477]', textColor: 'text-[#A96F44]' },
          { label: 'Sewa Aktif', value: activeCount, icon: Clock, color: 'from-[#D6B477] to-[#A96F44]', textColor: 'text-[#D6B477]' },
          { label: 'Selesai', value: completedCount, icon: CheckCircle, color: 'from-[#F2ECB6] to-[#D6B477]', textColor: 'text-[#A96F44]' },
          { label: 'Dibatalkan', value: cancelledCount, icon: X, color: 'from-[#7A6A5C] to-[#A96F44]', textColor: 'text-[#7A6A5C]' },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className="glass rounded-2xl p-4 sm:p-5 border border-[#D6B477]/20 card-hover animate-fade-in"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6A5C]">
                {stat.label}
              </span>
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-sm`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
            </div>
            <p className={`text-2xl font-bold ${stat.textColor}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Shimmer key={i} />)}
        </div>
      ) : error ? (
        <div className="glass rounded-2xl p-10 text-center border border-[#A96F44]/20">
          <div className="w-12 h-12 rounded-xl bg-[#F2ECB6]/50 flex items-center justify-center mx-auto mb-3">
            <X className="w-5 h-5 text-[#A96F44]" />
          </div>
          <p className="text-sm font-medium text-[#A96F44]">{error}</p>
          <button
            onClick={load}
            className="mt-3 text-sm text-[#A96F44] hover:text-[#D6B477] font-medium transition-colors"
          >
            Coba lagi
          </button>
        </div>
      ) : filteredRentals.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center border border-[#D6B477]/20">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F2ECB6]/50 to-[#D6B477]/30 flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="w-6 h-6 text-[#A96F44]" />
          </div>
          <p className="text-sm font-medium text-[#3B2A1E]">
            {search || filterStatus ? 'Tidak ada penyewaan yang cocok' : 'Belum ada penyewaan'}
          </p>
          <p className="text-xs text-[#7A6A5C] mt-1">
            {search || filterStatus
              ? 'Coba ubah filter atau kata kunci pencarian'
              : 'Klik "Sewa Baru" untuk membuat penyewaan pertama'
            }
          </p>
          {(search || filterStatus) && (
            <button
              onClick={() => { setSearch(''); setFilterStatus('') }}
              className="mt-4 text-sm text-[#A96F44] hover:text-[#D6B477] font-medium transition-colors"
            >
              Reset filter
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRentals.map((r, idx) => {
            const durasi = daysBetween(r.startDate, r.endDate)
            const today = new Date().toISOString().slice(0, 10)
            const sisaHari = r.status === 'ACTIVE' ? daysBetween(today, r.endDate) : 0
            const terlambat = r.status === 'ACTIVE' && sisaHari < 0
            const progress = durasi > 0
              ? Math.min(100, Math.round((daysBetween(r.startDate, today) / durasi) * 100))
              : 0
            const payPct = r.totalAmount > 0 ? Math.min(100, Math.round(((r.paidAmount || 0) / r.totalAmount) * 100)) : 0
            const itemCount = r.items?.length || 0
            return (
              <div
                key={r.id}
                className="glass rounded-2xl p-5 border border-[#D6B477]/20 card-hover animate-fade-in"
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center text-sm font-bold text-white shadow-sm shrink-0">
                      {r.orderNumber?.slice(-3)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#3B2A1E] text-sm">{r.orderNumber}</span>
                        <StatusBadge status={r.status} />
                        {itemCount > 0 && (
                          <span className="text-[10px] text-[#7A6A5C] bg-[#F2ECB6]/50 px-1.5 py-0.5 rounded-md border border-[#D6B477]/20">
                            {itemCount} item
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#7A6A5C] mt-0.5">
                        <User className="w-3 h-3 shrink-0" />
                        <span className="truncate">{r.customer?.name || '-'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {r.status === 'ACTIVE' && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg ${
                          terlambat ? 'bg-[#A96F44]/10 text-[#A96F44]' : 'bg-[#F2ECB6]/50 text-[#A96F44]'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {terlambat ? `Terlambat ${Math.abs(sisaHari)} hr` : `${sisaHari} hr lagi`}
                      </span>
                    )}
                    <button
                      onClick={() => openDetail(r)}
                      className="p-2 rounded-lg hover:bg-[#F2ECB6]/50 text-[#7A6A5C] hover:text-[#A96F44] transition-all"
                      title="Lihat detail"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-sm">
                  <div className="flex items-center gap-2 text-[#7A6A5C]">
                    <Calendar className="w-3.5 h-3.5 shrink-0 text-[#A96F44]" />
                    <span className="truncate">
                      {formatDate(r.startDate)} – {formatDate(r.endDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#7A6A5C]">
                    <DollarSign className="w-3.5 h-3.5 shrink-0 text-[#D6B477]" />
                    <span className="tabular-nums">
                      {formatCurrency(r.paidAmount || 0)} / {formatCurrency(r.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#7A6A5C]">
                    <Clock className="w-3.5 h-3.5 shrink-0 text-[#A96F44]" />
                    <span>{durasi} hari</span>
                  </div>
                </div>

                {(r.status === 'ACTIVE' || r.status === 'COMPLETED') && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {r.status === 'ACTIVE' && (
                      <div>
                        <div className="flex justify-between text-[10px] text-[#7A6A5C] mb-1">
                          <span>Kemajuan</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#F2ECB6]/50 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D6B477] to-[#A96F44] transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <div>
                      <div className="flex justify-between text-[10px] text-[#7A6A5C] mb-1">
                        <span>Pembayaran</span>
                        <span>{payPct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#F2ECB6]/50 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#A96F44] to-[#D6B477] transition-all duration-500"
                          style={{ width: `${payPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => { setModal(false); setErrors({}) }} title="Sewa Baru" maxWidth="max-w-xl">
        <div className="space-y-5">
          <Field label="Pelanggan" required error={errors.customerId}>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
              <select
                value={selectedCustomer}
                onChange={e => { setSelectedCustomer(e.target.value); setErrors(p => ({...p, customerId: ''})) }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all appearance-none"
              >
                <option value="">Pilih pelanggan</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.phone}
                  </option>
                ))}
              </select>
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Mulai" error={errors.startDate}>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                <input
                  type="date"
                  value={startDate}
                  onChange={e => { setStartDate(e.target.value); setErrors(p => ({...p, startDate: ''})) }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all"
                />
              </div>
            </Field>
            <Field label="Selesai" required error={errors.endDate}>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                <input
                  type="date"
                  value={endDate}
                  onChange={e => { setEndDate(e.target.value); setErrors(p => ({...p, endDate: ''})) }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all"
                />
              </div>
            </Field>
          </div>

          <Field label="Barang" error={errors.items}>
            <div className="relative">
              <ClipboardList className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
              <select
                onChange={e => {
                  if (e.target.value) {
                    addItem(e.target.value)
                    setErrors(p => ({...p, items: ''}))
                    e.target.value = ''
                  }
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all appearance-none"
              >
                <option value="">Tambah barang...</option>
                {items.map(i => (
                  <option key={i.id} value={i.id}>
                    {i.name}{i.brand ? ` (${i.brand})` : ''} — {formatCurrency(i.dailyRate)}/hari
                  </option>
                ))}
              </select>
            </div>
          </Field>

          {selectedItems.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#7A6A5C] uppercase tracking-wider">
                Item Dipilih ({selectedItems.length})
              </p>
              {selectedItems.map(si => (
                <div
                  key={si.itemId}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-[#F2ECB6]/30 to-white/80 border border-[#D6B477]/20"
                >
                  <span className="flex-1 text-sm font-medium text-[#3B2A1E] truncate">{si.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#7A6A5C]">Qty</span>
                    <input
                      type="number"
                      min="1"
                      value={si.quantity}
                      onChange={e => updateQty(si.itemId, Number(e.target.value))}
                      className="w-14 px-2 py-1 rounded-lg border border-[#D6B477]/30 text-sm text-center text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 transition-all"
                    />
                  </div>
                  <span className="text-sm font-medium text-[#7A6A5C] w-24 text-right tabular-nums">
                    {formatCurrency(si.dailyRate * si.quantity)}
                    <span className="text-[10px] text-[#7A6A5C]">/hari</span>
                  </span>
                  <button
                    onClick={() => removeItem(si.itemId)}
                    className="p-1 rounded-lg hover:bg-[#F2ECB6]/50 text-[#A96F44] hover:text-[#D6B477] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedItems.length > 0 && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#F2ECB6]/40 to-[#D6B477]/20 border border-[#D6B477]/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#7A6A5C]">Total Sewa</p>
                  <p className="text-[10px] text-[#7A6A5C]">
                    {totalDays} hari x {selectedItems.length} item
                  </p>
                </div>
                <p className="text-xl font-bold text-[#A96F44] tabular-nums">
                  {formatCurrency(totalSewa)}
                </p>
              </div>
            </div>
          )}

          {selectedItems.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Uang Muka (DP)">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6A5C] text-sm font-medium">Rp</span>
                  <input
                    type="number"
                    min={0}
                    value={downPayment}
                    onChange={e => setDownPayment(e.target.value)}
                    placeholder="0"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </Field>
              <Field label="Diskon">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6A5C] text-sm font-medium">Rp</span>
                  <input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={e => setDiscount(e.target.value)}
                    placeholder="0"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white/70 text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/30 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </Field>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setModal(false)}
              className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all"
            >
              Batal
            </button>
            <button
              onClick={save}
              disabled={saving || !selectedCustomer || !endDate || selectedItems.length === 0}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {saving ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Menyimpan...</>
              ) : (
                'Buat Sewa'
              )}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Detail ${detail?.orderNumber || ''}`}
        maxWidth="max-w-xl"
      >
        {detail && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#F2ECB6]/40 to-[#D6B477]/20 border border-[#D6B477]/30">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center text-lg font-bold text-white shadow-md shrink-0">
                  {detail.orderNumber?.slice(-3)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-[#3B2A1E]">{detail.orderNumber}</h3>
                    <StatusBadge status={detail.status} />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#7A6A5C] mt-1">
                    <User className="w-3.5 h-3.5" />
                    {detail.customer?.name || '-'}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl glass border border-[#D6B477]/20">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6A5C] mb-1">Mulai</p>
                <div className="flex items-center gap-1.5 text-[#3B2A1E] font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#A96F44] shrink-0" />
                  {formatDate(detail.startDate)}
                </div>
              </div>
              <div className="p-3 rounded-xl glass border border-[#D6B477]/20">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6A5C] mb-1">Selesai</p>
                <div className="flex items-center gap-1.5 text-[#3B2A1E] font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#D6B477] shrink-0" />
                  {formatDate(detail.endDate)}
                </div>
              </div>
              <div className="p-3 rounded-xl glass border border-[#D6B477]/20">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6A5C] mb-1">Durasi</p>
                <div className="flex items-center gap-1.5 text-[#3B2A1E] font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#A96F44] shrink-0" />
                  {daysBetween(detail.startDate, detail.endDate)} hari
                </div>
              </div>
              <div className="p-3 rounded-xl glass border border-[#D6B477]/20">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6A5C] mb-1">Status</p>
                <div className="mt-0.5">
                  <StatusBadge status={detail.status} />
                </div>
              </div>
            </div>

            {detail.items && detail.items.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-[#3B2A1E] mb-2 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-[#A96F44]" />
                  Barang
                </h4>
                <div className="space-y-1.5">
                  {detail.items.map((si: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#F2ECB6]/30 to-white/60 border border-[#D6B477]/20"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#A96F44] shrink-0" />
                        <span className="text-sm text-[#3B2A1E] truncate">
                          {si.item?.name || si.name}
                        </span>
                        <span className="text-xs text-[#7A6A5C] font-medium">x{si.quantity}</span>
                      </div>
                      <span className="text-sm font-medium text-[#7A6A5C] tabular-nums shrink-0 ml-2">
                        {formatCurrency(si.dailyRate * si.quantity)}
                        <span className="text-[10px] text-[#7A6A5C]">/hari</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detail.notes && (
              <div className="p-3 rounded-xl bg-[#F2ECB6]/40 border border-[#D6B477]/30">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A96F44] mb-1">Catatan</p>
                <p className="text-sm text-[#3B2A1E]">{detail.notes}</p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-gradient-to-r from-[#A96F44]/10 to-[#D6B477]/20 border border-[#D6B477]/30">
              <h4 className="text-sm font-semibold text-[#3B2A1E] mb-3 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-[#A96F44]" />
                Ringkasan Pembayaran
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-[#7A6A5C]">Total Sewa</span>
                  <span className="font-semibold text-[#3B2A1E] tabular-nums">
                    {formatCurrency(detail.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#7A6A5C]">Dibayar</span>
                  <span className="font-semibold text-[#A96F44] tabular-nums">
                    {formatCurrency(detail.paidAmount || 0)}
                  </span>
                </div>
                <div className="border-t border-[#D6B477]/30 pt-2 flex justify-between items-center">
                  <span className="text-[#3B2A1E] font-medium">Sisa Tagihan</span>
                  <span className="font-bold text-lg tabular-nums text-[#3B2A1E]">
                    {formatCurrency(detail.totalAmount - (detail.paidAmount || 0))}
                  </span>
                </div>
              </div>
            </div>

            {detail.status === 'ACTIVE' && (
              <div className="space-y-3 pt-1">
                <div className="p-3 rounded-xl bg-[#F2ECB6]/40 border border-[#D6B477]/30 text-center">
                  <p className="text-xs text-[#7A6A5C]">
                    Proses pengembalian barang dilakukan di halaman{' '}
                    <span className="font-semibold text-[#A96F44]">Pengembalian</span>
                  </p>
                </div>
                <button
                  onClick={() => handleCancel(detail.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#A96F44]/30 text-[#A96F44] text-sm font-semibold hover:bg-[#F2ECB6]/50 transition-all"
                >
                  <X className="w-4 h-4" />
                  Batalkan Sewa
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
