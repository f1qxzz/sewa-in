import { useEffect, useState } from 'react'
import { Search, Undo2, AlertTriangle, DollarSign, Calendar, RefreshCw, User, Package, Plus, CheckCircle } from 'lucide-react'
import { api } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import Field from '../components/Field'
import { formatCurrency, formatDate } from '../lib/utils'
import { validateReturn, type FieldErrors } from '../lib/validation'

interface ReturnRecord {
  id: string
  rentalOrder?: {
    orderNumber: string
    customer?: { id: string; name: string }
  }
  item?: { id: string; name: string }
  returnDate: string
  actualReturnDate: string
  condition: string
  lateFee: number
  damageFee: number
  notes?: string
}

interface ActiveRental {
  id: string
  orderNumber: string
  customer: { id: string; name: string }
  startDate: string
  endDate: string
  totalAmount: number
  items: { item: { id: string; name: string }; quantity: number; dailyRate: number }[]
}

const conditionMeta: Record<string, { label: string; dot: string; bg: string; text: string }> = {
  GOOD:    { label: 'Baik',    dot: 'bg-[#A96F44]', bg: 'bg-[#FDF6F0]/80', text: 'text-[#704728]' },
  DAMAGED: { label: 'Rusak',   dot: 'bg-[#E07060]', bg: 'bg-[#FEF2F2]/80', text: 'text-[#C46050]' },
}

export default function ReturnsPage() {
  const [returns, setReturns] = useState<ReturnRecord[]>([])
  const [activeRentals, setActiveRentals] = useState<ActiveRental[]>([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [selectedRental, setSelectedRental] = useState<ActiveRental | null>(null)
  const [actualDate, setActualDate] = useState(new Date().toISOString().slice(0, 10))
  const [condition, setCondition] = useState<'GOOD' | 'DAMAGED'>('GOOD')
  const [damageFee, setDamageFee] = useState(0)
  const [damageNote, setDamageNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  const totalLateFees = returns.reduce((s, r) => s + r.lateFee, 0)
  const totalDamageFees = returns.reduce((s, r) => s + r.damageFee, 0)
  const totalReturns = returns.length
  const lateCount = returns.filter((r) => r.lateFee > 0).length
  const damageCount = returns.filter((r) => r.damageFee > 0).length

  const load = async () => {
    setLoading(true)
    try {
      const data = await api.getReturns(search || undefined)
      setReturns(data)
      setError('')
    } catch {
      setError('Gagal memuat data pengembalian')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [search])

  const openReturn = async () => {
    try {
      const rentals = await api.getActiveRentals()
      setActiveRentals(rentals)
      setActualDate(new Date().toISOString().slice(0, 10))
      setCondition('GOOD')
      setDamageFee(0)
      setDamageNote('')
      setSelectedRental(null)
      setErrors({})
      setModal(true)
    } catch {
      setError('Gagal memuat data sewa aktif')
    }
  }

  const selectRental = (id: string) => {
    setSelectedRental(activeRentals.find((r) => r.id === id) || null)
  }

  const calculateLateFee = (): number => {
    if (!selectedRental || !actualDate) return 0
    const lateDays = Math.ceil(
      (new Date(actualDate).getTime() - new Date(selectedRental.endDate).getTime()) / (1000 * 3600 * 24),
    )
    if (lateDays <= 0) return 0
    const dailyTotal = selectedRental.items.reduce((sum, i) => sum + i.dailyRate * i.quantity, 0)
    return lateDays * dailyTotal
  }

  const save = async () => {
    const errs = validateReturn({ rentalOrderId: selectedRental?.id || '', actualReturnDate: actualDate })
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setSaving(true)
    try {
      await api.createReturn({
        rentalOrderId: selectedRental.id,
        actualReturnDate: new Date(actualDate).toISOString(),
        condition,
        damageFee,
        damageNotes: damageNote || undefined,
      })
      setModal(false)
      load()
    } catch (e: any) {
      setError(e.message || 'Gagal memproses pengembalian')
    } finally {
      setSaving(false)
    }
  }

  const toggleDetail = (id: string) => {
    setDetailId((prev) => (prev === id ? null : id))
  }

  const getCond = (c: string) =>
    conditionMeta[c] ?? { label: c, dot: 'bg-[#7A6A5C]', bg: 'bg-[#F8F3E8]/80', text: 'text-[#7A6A5C]' }

  return (
    <div className="animate-fade-in space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-gradient text-2xl font-bold text-[#3B2A1E] tracking-tight">Pengembalian</h1>
          <p className="text-sm text-[#7A6A5C] mt-1">{totalReturns} total pengembalian</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={load}
            title="Muat ulang"
            className="p-2.5 rounded-xl border border-[#D6B477]/30 glass hover:bg-white/90 hover:border-[#D6B477]/50 text-[#7A6A5C] hover:text-[#3B2A1E] transition-all shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={openReturn}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#9A5F34] hover:to-[#C6A467] shadow-lg shadow-[#A96F44]/30 transition-all duration-200 hover:shadow-xl hover:shadow-[#A96F44]/40 active:scale-[0.97]"
          >
            <Undo2 className="w-4 h-4" />
            Proses Pengembalian
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#D6B477]/30 glass p-5 shadow-sm card-hover">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#A96F44]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#F2ECB6] flex items-center justify-center">
                <Undo2 className="w-4 h-4 text-[#A96F44]" />
              </div>
              <span className="text-[11px] font-semibold text-[#A96F44] uppercase tracking-wider">Total Pengembalian</span>
            </div>
            <p className="text-2xl font-bold text-[#3B2A1E]">{totalReturns}</p>
            <p className="text-xs text-[#7A6A5C] mt-1">Seluruh transaksi pengembalian</p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#D6B477]/30 glass p-5 shadow-sm card-hover">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#D6B477]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#F2ECB6] flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-[#A96F44]" />
              </div>
              <span className="text-[11px] font-semibold text-[#A96F44] uppercase tracking-wider">Denda Keterlambatan</span>
            </div>
            <p className="text-2xl font-bold text-[#3B2A1E]">{formatCurrency(totalLateFees)}</p>
            <p className="text-xs text-[#7A6A5C] mt-1">{lateCount} transaksi terkena denda</p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#E07060]/30 glass p-5 shadow-sm card-hover">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#E07060]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#FEF2F2] flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-[#C46050]" />
              </div>
              <span className="text-[11px] font-semibold text-[#C46050] uppercase tracking-wider">Denda Kerusakan</span>
            </div>
            <p className="text-2xl font-bold text-[#3B2A1E]">{formatCurrency(totalDamageFees)}</p>
            <p className="text-xs text-[#7A6A5C] mt-1">{damageCount} transaksi terkena denda</p>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-[#7A6A5C]" />
        </div>
        <input
          type="text"
          placeholder="Cari pengembalian..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6B477]/30 glass text-sm placeholder:text-[#7A6A5C] text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] transition-all"
        />
      </div>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-2xl border border-[#D6B477]/20 bg-white/80 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-[#D6B477]/30" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[#D6B477]/30 rounded w-1/3" />
                  <div className="h-3 bg-[#F2ECB6]/50 rounded w-1/4" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="h-3 bg-[#F2ECB6]/50 rounded w-2/3" />
                <div className="h-3 bg-[#F2ECB6]/50 rounded w-2/3" />
                <div className="h-3 bg-[#F2ECB6]/50 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-[#C46050]" />
          </div>
          <p className="text-sm font-medium text-[#C46050]">{error}</p>
          <button
            onClick={load}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#9A5F34] hover:to-[#C6A467] shadow-md transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Coba Lagi
          </button>
        </div>
      ) : returns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-[#F2ECB6]/50 flex items-center justify-center mb-4">
            <Undo2 className="w-7 h-7 text-[#D6B477]" />
          </div>
          <p className="text-sm font-medium text-[#3B2A1E]">Belum ada pengembalian</p>
          <p className="text-xs text-[#7A6A5C] mt-1">Pengembalian akan muncul di sini setelah diproses</p>
          <button
            onClick={openReturn}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#9A5F34] hover:to-[#C6A467] shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            Proses Pengembalian Baru
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map((r) => {
            const open = detailId === r.id
            const totalFees = r.lateFee + r.damageFee

            return (
              <div key={r.id} className="group">
                <button
                  onClick={() => toggleDetail(r.id)}
                  className="w-full text-left"
                >
                  <div
                    className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-all duration-200 ${open ? 'border-[#D6B477]/50 shadow-md rounded-b-none' : 'glass border-[#D6B477]/20 card-hover'}`}
                  >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none" />
                    <div className="relative">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-sm shrink-0">
                            <Undo2 className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-semibold text-[#3B2A1E] text-sm">
                                {r.rentalOrder?.orderNumber || '\u2014'}
                              </span>
                              <StatusBadge status={r.condition} />
                            </div>
                            <div className="flex items-center gap-4 mt-1.5">
                              <div className="flex items-center gap-1.5 text-xs text-[#7A6A5C]">
                                <User className="w-3 h-3" />
                                {r.rentalOrder?.customer?.name || '\u2014'}
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-[#7A6A5C]">
                                <Calendar className="w-3 h-3" />
                                {formatDate(r.actualReturnDate)}
                              </div>
                            </div>
                          </div>
                        </div>
                        {totalFees > 0 && (
                          <span className="text-sm font-bold text-[#A96F44] shrink-0">{formatCurrency(totalFees)}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {r.lateFee > 0 && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2ECB6]/50 border border-[#D6B477]/30 text-[#A96F44] text-xs font-medium">
                            <DollarSign className="w-3 h-3" />
                            Denda telat: {formatCurrency(r.lateFee)}
                          </span>
                        )}
                        {r.damageFee > 0 && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF2F2]/80 border border-[#E07060]/30 text-[#C46050] text-xs font-medium">
                            <AlertTriangle className="w-3 h-3" />
                            Denda rusak: {formatCurrency(r.damageFee)}
                          </span>
                        )}
                        {r.lateFee === 0 && r.damageFee === 0 && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2ECB6]/50 border border-[#D6B477]/30 text-[#A96F44] text-xs font-medium">
                            <CheckCircle className="w-3 h-3" />
                            Tepat waktu & kondisi baik
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
                {open && (
                  <div className="rounded-b-2xl border-x border-b border-[#D6B477]/30 glass px-5 py-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-xl bg-[#F2ECB6]/50 border border-[#D6B477]/30 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-[#D6B477]/30 flex items-center justify-center">
                            <DollarSign className="w-3.5 h-3.5 text-[#A96F44]" />
                          </div>
                          <span className="text-xs font-semibold text-[#A96F44] uppercase tracking-wide">
                            Denda Keterlambatan
                          </span>
                        </div>
                        <p className="text-lg font-bold text-[#A96F44]">{formatCurrency(r.lateFee)}</p>
                        <p className="text-xs text-[#7A6A5C] mt-0.5">Biaya keterlambatan pengembalian</p>
                      </div>
                      <div className="rounded-xl bg-[#FEF2F2]/70 border border-[#E07060]/30 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-[#FEF2F2] flex items-center justify-center">
                            <AlertTriangle className="w-3.5 h-3.5 text-[#C46050]" />
                          </div>
                          <span className="text-xs font-semibold text-[#C46050] uppercase tracking-wide">
                            Denda Kerusakan
                          </span>
                        </div>
                        <p className="text-lg font-bold text-[#C46050]">{formatCurrency(r.damageFee)}</p>
                        <p className="text-xs text-[#C46050]/70 mt-0.5">Biaya perbaikan kerusakan</p>
                        {r.notes && (
                          <p className="text-xs text-[#C46050]/70 mt-1 italic leading-relaxed">
                            Catatan: {r.notes}
                          </p>
                        )}
                      </div>
                      <div className="rounded-xl bg-gradient-to-br from-[#A96F44]/10 to-[#D6B477]/10 border border-[#D6B477]/30 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-[#D6B477]/30 flex items-center justify-center">
                            <Undo2 className="w-3.5 h-3.5 text-[#A96F44]" />
                          </div>
                          <span className="text-xs font-semibold text-[#A96F44] uppercase tracking-wide">
                            Total Denda
                          </span>
                        </div>
                        <p className="text-lg font-bold text-[#A96F44]">{formatCurrency(totalFees)}</p>
                        <p className="text-xs text-[#7A6A5C] mt-0.5">Keseluruhan biaya denda</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => { setModal(false); setErrors({}) }} title="Proses Pengembalian" maxWidth="max-w-xl">
        <div className="space-y-5">
          <Field label="Pilih Sewa Aktif" required error={errors.rentalOrderId}>
            <select
              value={selectedRental?.id || ''}
              onChange={(e) => { selectRental(e.target.value); setErrors(p => ({...p, rentalOrderId: ''})) }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] transition-all appearance-none"
            >
              <option value="">Pilih sewa yang akan dikembalikan...</option>
              {activeRentals.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.orderNumber} {'\u2014'} {r.customer?.name}
                </option>
              ))}
            </select>
          </Field>

          {selectedRental && (
            <>
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#A96F44]/10 to-[#D6B477]/10 border border-[#D6B477]/30 p-4">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#A96F44]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="relative">
                  <p className="text-[10px] font-semibold text-[#A96F44] uppercase tracking-wider mb-2">
                    Informasi Sewa
                  </p>
                  <p className="text-sm font-bold text-[#3B2A1E]">{selectedRental.orderNumber}</p>
                  <div className="flex items-center gap-1.5 text-xs text-[#7A6A5C] mt-1">
                    <User className="w-3 h-3" />
                    {selectedRental.customer?.name}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#7A6A5C] mt-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(selectedRental.startDate)} {'\u2014'} {formatDate(selectedRental.endDate)}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedRental.items.map((i, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/60 text-xs text-[#7A6A5C]"
                      >
                        <Package className="w-3 h-3" />
                        {i.item.name} {'\u00D7'}{i.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Field label="Tanggal Kembali" required error={errors.actualReturnDate}>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                  <input
                    type="date"
                    value={actualDate}
                    onChange={(e) => { setActualDate(e.target.value); setErrors(p => ({...p, actualReturnDate: ''})) }}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] transition-all"
                  />
                </div>
              </Field>

              {calculateLateFee() > 0 && (
                <div className="rounded-xl bg-gradient-to-r from-[#F2ECB6] to-[#F2ECB6]/50 border border-[#D6B477]/40 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-lg bg-[#D6B477]/30 flex items-center justify-center">
                      <DollarSign className="w-3.5 h-3.5 text-[#A96F44]" />
                    </div>
                    <p className="text-xs font-semibold text-[#A96F44]">Denda Keterlambatan</p>
                  </div>
                  <p className="text-xl font-bold text-[#A96F44] mt-1">{formatCurrency(calculateLateFee())}</p>
                  <p className="text-xs text-[#7A6A5C] mt-0.5">
                    Pengembalian melewati batas waktu sewa
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#3B2A1E] mb-1.5">Kondisi Barang</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCondition('GOOD')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${condition === 'GOOD' ? 'bg-[#F2ECB6] border-[#D6B477] text-[#A96F44] shadow-sm' : 'bg-white border-[#D6B477]/20 text-[#7A6A5C] hover:border-[#D6B477]/50'}`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Baik
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCondition('DAMAGED')
                      if (damageFee === 0) setDamageFee(50000)
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${condition === 'DAMAGED' ? 'bg-[#FEF2F2] border-[#E07060]/50 text-[#C46050] shadow-sm' : 'bg-white border-[#D6B477]/20 text-[#7A6A5C] hover:border-[#D6B477]/50'}`}
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Rusak
                  </button>
                </div>
              </div>

              {condition === 'DAMAGED' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3B2A1E] mb-1.5">Denda Kerusakan</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                      <input
                        type="number"
                        min={0}
                        value={damageFee}
                        onChange={(e) => setDamageFee(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3B2A1E] mb-1.5">Catatan</label>
                    <input
                      type="text"
                      value={damageNote}
                      onChange={(e) => setDamageNote(e.target.value)}
                      placeholder="Deskripsi kerusakan..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6B477]/30 bg-white text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] transition-all"
                    />
                  </div>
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
                  disabled={saving}
                  className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Memproses...</>
                  ) : (
                    'Proses Pengembalian'
                  )}
                </button>
              </div>
            </>
          )}

          {!selectedRental && (
            <div className="flex items-center justify-center py-8">
              <p className="text-xs text-[#7A6A5C]">Pilih sewa aktif untuk melanjutkan</p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
