import { useEffect, useState } from 'react'
import {
  Plus, Search, DollarSign, Calendar, CreditCard, RefreshCw, Trash2,
  TrendingUp, Wallet, Landmark, Smartphone, AlertTriangle,
} from 'lucide-react'
import { api } from '../lib/api'
import Modal from '../components/Modal'
import Field from '../components/Field'
import { formatCurrency, formatDateFull } from '../lib/utils'
import { validatePayment, type FieldErrors } from '../lib/validation'

interface Payment {
  id: string
  rentalOrder?: { orderNumber: string; customer?: { name: string } }
  rentalOrderNumber?: string
  amount: number
  method: string
  paidAt: string
  customerName?: string
  notes?: string
}

interface ActiveRental {
  id: string
  orderNumber: string
  customer?: { name: string }
  totalAmount: number
  paidAmount?: number
}

type PaymentMethod = 'CASH' | 'TRANSFER' | 'E_WALLET' | 'DEBIT' | 'KREDIT'

interface PaymentForm {
  rentalOrderId: string
  amount: string
  method: PaymentMethod
  notes: string
}

const METHOD_CONFIG: Record<string, { label: string; icon: any; gradient: string; badgeBg: string; badgeText: string; ring: string }> = {
  CASH:     { label: 'Tunai',    icon: Wallet,      gradient: 'from-[#A96F44] to-[#D6B477]',    badgeBg: 'bg-[#FDF6F0]',   badgeText: 'text-[#A96F44]',   ring: 'ring-[#A96F44]/20' },
  TRANSFER: { label: 'Transfer', icon: Landmark,    gradient: 'from-[#D6B477] to-[#F2ECB6]',    badgeBg: 'bg-[#FFFBF0]',    badgeText: 'text-[#7A6A5C]',   ring: 'ring-[#D6B477]/20' },
  E_WALLET: { label: 'E-Wallet', icon: Smartphone,  gradient: 'from-[#A96F44] to-[#F2ECB6]',    badgeBg: 'bg-[#F8F3E8]',    badgeText: 'text-[#A96F44]',   ring: 'ring-[#A96F44]/20' },
  DEBIT:    { label: 'Debit',    icon: CreditCard,   gradient: 'from-[#D6B477] to-[#7A6A5C]',   badgeBg: 'bg-[#FDF6F0]',    badgeText: 'text-[#7A6A5C]',   ring: 'ring-[#D6B477]/20' },
  KREDIT:   { label: 'Kredit',   icon: CreditCard,   gradient: 'from-[#A96F44] to-[#7A6A5C]',   badgeBg: 'bg-[#FFFBF0]',    badgeText: 'text-[#3B2A1E]',   ring: 'ring-[#A96F44]/20' },
}

interface StatCardDef {
  label: string
  icon: any
  gradient: string
  shadowColor: string
  decorGradient: string
}

const STAT_CARDS: Record<string, StatCardDef> = {
  totalRevenue: {
    label: 'Total Penerimaan',
    icon: DollarSign,
    gradient: 'from-[#A96F44] to-[#D6B477]',
    shadowColor: 'shadow-[#A96F44]/20',
    decorGradient: 'from-[#A96F44]/10 to-[#D6B477]/10',
  },
  totalTransactions: {
    label: 'Total Transaksi',
    icon: TrendingUp,
    gradient: 'from-[#D6B477] to-[#F2ECB6]',
    shadowColor: 'shadow-[#D6B477]/30',
    decorGradient: 'from-[#D6B477]/10 to-[#F2ECB6]/10',
  },
  averagePayment: {
    label: 'Rata-rata Pembayaran',
    icon: Wallet,
    gradient: 'from-[#A96F44] to-[#F2ECB6]',
    shadowColor: 'shadow-[#A96F44]/20',
    decorGradient: 'from-[#A96F44]/10 to-[#F2ECB6]/10',
  },
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [activeRentals, setActiveRentals] = useState<ActiveRental[]>([])
  const [form, setForm] = useState<PaymentForm>({ rentalOrderId: '', amount: '', method: 'CASH', notes: '' })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})

  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadPayments = async (q?: string) => {
    setLoading(true)
    setError('')
    try {
      const data = await api.getPayments(q || undefined)
      setPayments(data)
    } catch {
      setError('Gagal memuat data pembayaran')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadPayments(search) }, [search])

  const handleRefresh = () => loadPayments(search)

  const handleOpenAdd = async () => {
    try {
      const rentals = await api.getActiveRentals()
      setActiveRentals(rentals)
      setForm({ rentalOrderId: '', amount: '', method: 'CASH', notes: '' })
      setErrors({})
      setModalOpen(true)
    } catch {
      setError('Gagal memuat data sewa aktif')
    }
  }

  const handleSave = async () => {
    const errs = validatePayment({ rentalOrderId: form.rentalOrderId, amount: form.amount })
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setSaving(true)
    try {
      await api.createPayment({
        rentalOrderId: form.rentalOrderId,
        amount: Number(form.amount),
        method: form.method,
        notes: form.notes || undefined,
      })
      setModalOpen(false)
      loadPayments(search)
    } catch (e: any) {
      setError(e.message || 'Gagal menyimpan pembayaran')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (p: Payment) => setDeleteTarget(p)

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deletePayment(deleteTarget.id)
      setDeleteTarget(null)
      loadPayments(search)
    } catch (e: any) {
      setError(e.message || 'Gagal menghapus pembayaran')
    } finally {
      setDeleting(false)
    }
  }

  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0)
  const totalTransactions = payments.length
  const averagePayment = totalTransactions > 0 ? Math.round(totalAmount / totalTransactions) : 0

  const stats: [string, number][] = [
    ['totalRevenue', totalAmount],
    ['totalTransactions', totalTransactions],
    ['averagePayment', averagePayment],
  ]

  const customerName = (p: Payment): string =>
    p.customerName || p.rentalOrder?.customer?.name || 'Pelanggan'

  const orderLabel = (p: Payment): string =>
    p.rentalOrderNumber || p.rentalOrder?.orderNumber || ''

  return (
    <div className="min-h-screen space-y-6 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gradient">Pembayaran</h1>
          <p className="text-sm text-[#7A6A5C] mt-1">
            {totalTransactions} transaksi tercatat
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2.5 rounded-xl glass text-[#7A6A5C] hover:text-[#A96F44] transition-all disabled:opacity-50"
            title="Muat ulang"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8B5A36] hover:to-[#C4A366] shadow-lg shadow-[#A96F44]/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah Pembayaran
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {stats.map(([key, value], idx) => {
          const cfg = STAT_CARDS[key]
          const Icon = cfg.icon
          return (
            <div
              key={key}
              className={'relative overflow-hidden rounded-2xl glass shadow-xl p-5 card-hover animate-fade-in animate-fade-in-delay-' + (idx + 1)}
            >
              <div
                className={'absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ' + cfg.decorGradient + ' rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none'}
              />
              <div className="relative">
                <div
                  className={'w-10 h-10 rounded-xl bg-gradient-to-br ' + cfg.gradient + ' flex items-center justify-center shadow-lg mb-3'}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#7A6A5C]">
                  {cfg.label}
                </p>
                <p className="text-2xl font-bold text-[#3B2A1E] mt-1">
                  {key === 'totalTransactions' ? value : formatCurrency(value)}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
        <input
          type="text"
          placeholder="Cari pembayaran..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
        />
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl glass p-5 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#D6B477]/30" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 bg-[#D6B477]/30 rounded" />
                  <div className="h-3 w-32 bg-[#F2ECB6]/50 rounded" />
                </div>
                <div className="text-right space-y-2">
                  <div className="h-5 w-24 bg-[#D6B477]/30 rounded ml-auto" />
                  <div className="h-3 w-16 bg-[#F2ECB6]/50 rounded ml-auto" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl glass p-8 text-center border border-[#A96F44]/20">
          <div className="w-14 h-14 rounded-2xl bg-[#FDF6F0] flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6 text-[#A96F44]" />
          </div>
          <p className="text-sm font-medium text-[#A96F44] mb-3">{error}</p>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#A96F44]/20 bg-white text-sm font-medium text-[#A96F44] hover:bg-[#FDF6F0] transition-colors shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {!loading && !error && payments.length === 0 && (
        <div className="rounded-2xl glass p-12 text-center card-hover">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FDF6F0] to-[#FFFBF0] flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-[#A96F44]" />
          </div>
          <p className="text-base font-semibold text-[#3B2A1E]">Belum Ada Pembayaran</p>
          <p className="text-sm text-[#7A6A5C] mt-1 mb-5">
            Mulai catat pembayaran pertama Anda
          </p>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8B5A36] hover:to-[#C4A366] shadow-lg shadow-[#A96F44]/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah Pembayaran
          </button>
        </div>
      )}

      {!loading && !error && payments.length > 0 && (
        <div className="space-y-3">
          {payments.map((p) => {
            const cfg = METHOD_CONFIG[p.method] || METHOD_CONFIG.CASH
            const Icon = cfg.icon
            return (
              <div
                key={p.id}
                className="group rounded-2xl glass p-5 transition-all duration-200 card-hover"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={'w-10 h-10 rounded-xl bg-gradient-to-br ' + cfg.gradient + ' flex items-center justify-center shadow-lg shrink-0'}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-[#3B2A1E] text-sm truncate">
                          {customerName(p)}
                        </span>
                        {orderLabel(p) && (
                          <span className="text-xs text-[#7A6A5C] font-mono shrink-0">
                            #{orderLabel(p)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span
                          className={'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ' + cfg.badgeBg + ' ' + cfg.badgeText + ' ring-1 ' + cfg.ring}
                        >
                          {cfg.label}
                        </span>
                        <span className="text-[10px] text-[#7A6A5C] flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDateFull(p.paidAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:pl-0">
                    <div className="text-right">
                      <p className="text-base font-bold text-[#3B2A1E]">
                        {formatCurrency(p.amount)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteClick(p)}
                      className="p-2 rounded-xl opacity-0 group-hover:opacity-100 hover:bg-[#FDF6F0] text-[#7A6A5C] hover:text-[#A96F44] transition-all"
                      title="Hapus pembayaran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {p.notes && (
                  <p className="text-xs text-[#7A6A5C] mt-3 ml-14 italic border-l-2 border-[#D6B477]/30 pl-3 leading-relaxed">
                    {p.notes}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setErrors({}) }}
        title="Tambah Pembayaran"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <Field label="Sewa Aktif" error={errors.rentalOrderId}>
            <select
              value={form.rentalOrderId}
              onChange={(e) => { setForm({ ...form, rentalOrderId: e.target.value }); setErrors(p => ({...p, rentalOrderId: ''})) }}
              className="w-full px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
            >
              <option value="">Pilih sewa...</option>
              {activeRentals.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.orderNumber} — {r.customer?.name} (sisa:{' '}
                  {formatCurrency((r.totalAmount || 0) - (r.paidAmount || 0))})
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Jumlah" required error={errors.amount}>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6A5C] text-sm font-medium">
                  Rp
                </span>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => { setForm({ ...form, amount: e.target.value }); setErrors(p => ({...p, amount: ''})) }}
                  placeholder="0"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </Field>
            <Field label="Metode">
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })}
                className="w-full px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
              >
                <option value="CASH">Tunai</option>
                <option value="TRANSFER">Transfer</option>
                <option value="E_WALLET">E-Wallet</option>
                <option value="DEBIT">Debit</option>
                <option value="KREDIT">Kredit</option>
              </select>
            </Field>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2A1E] mb-1.5">
              Catatan <span className="text-[#7A6A5C] font-normal">(opsional)</span>
            </label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Tambahkan catatan..."
              className="w-full px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setModalOpen(false)}
              className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.rentalOrderId || !form.amount}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {saving ? <><RefreshCw className="w-4 h-4 animate-spin" /> Menyimpan...</> : 'Tambah Pembayaran'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Pembayaran"
        maxWidth="max-w-sm"
      >
        <div className="text-center py-2">
          <div className="w-14 h-14 rounded-2xl bg-[#FDF6F0] flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6 text-[#A96F44]" />
          </div>
          <p className="text-sm text-[#7A6A5C]">
            Apakah Anda yakin ingin menghapus pembayaran ini?
            Tindakan ini tidak dapat dibatalkan.
          </p>

          {deleteTarget && (
            <div className="mt-4 p-3 rounded-xl bg-[#FDF6F0] text-left">
              <p className="text-sm font-semibold text-[#3B2A1E]">
                {formatCurrency(deleteTarget.amount)}
              </p>
              <p className="text-xs text-[#7A6A5C] mt-0.5">
                {customerName(deleteTarget)}
                {orderLabel(deleteTarget) && (' \u2014 ' + orderLabel(deleteTarget))}
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setDeleteTarget(null)}
              className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#7A6A5C] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {deleting ? <><RefreshCw className="w-4 h-4 animate-spin" /> Menghapus...</> : 'Hapus'}
            </button>
          </div>
        </div>
      </Modal>

    </div>
  )
}
