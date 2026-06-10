import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Phone, Mail, MapPin, User, CalendarDays, ClipboardList, TrendingUp, RefreshCw, AlertTriangle } from 'lucide-react'
import { api } from '../lib/api'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatCurrency } from '../lib/utils'
import Field from '../components/Field'
import { validateCustomer, type FieldErrors } from '../lib/validation'

interface Customer { id: string; name: string; phone: string; email?: string; address?: string; idCard?: string; notes?: string; createdAt: string; _count?: { rentals: number } }
interface Rental { id: string; orderNumber: string; startDate: string; endDate: string; status: string; totalAmount: number }

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [modal, setModal] = useState(false)
  const [edit, setEdit] = useState<Customer | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', idCard: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [detailModal, setDetailModal] = useState(false)
  const [detailCustomer, setDetailCustomer] = useState<Customer | null>(null)
  const [customerRentals, setCustomerRentals] = useState<Rental[]>([])
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null)

  const load = async () => { setLoading(true); setError(''); try { const d = await api.getCustomers(search); setCustomers(d) } catch { setError('Gagal memuat data') } finally { setLoading(false) } }
  useEffect(() => { load() }, [search])

  const openAdd = () => { setEdit(null); setErrors({}); setForm({ name: '', phone: '', email: '', address: '', idCard: '', notes: '' }); setModal(true) }
  const openEdit = (c: Customer) => { setEdit(c); setErrors({}); setForm({ name: c.name, phone: c.phone, email: c.email || '', address: c.address || '', idCard: c.idCard || '', notes: c.notes || '' }); setModal(true) }

  const save = async () => {
    const v = validateCustomer(form)
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setSaving(true)
    try {
      if (edit) await api.updateCustomer(edit.id, form)
      else await api.createCustomer(form)
      setModal(false); load()
    } catch (e: any) { setErrors({ submit: e.message }) }
    finally { setSaving(false) }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deleteCustomer(deleteTarget.id); setDeleteTarget(null); load()
    } catch (err: any) { setError(err.message) }
    finally { setDeleting(false) }
  }

  const viewDetail = async (c: Customer) => {
    setDetailCustomer(c)
    try {
      const all = await api.getRentals()
      setCustomerRentals(all.filter((r: any) => r.customerId === c.id || r.customer?.id === c.id))
    } catch { setCustomerRentals([]) }
    setDetailModal(true)
  }

  const totalCustomers = customers.length
  const totalRentals = customers.reduce((s, c) => s + (c._count?.rentals || 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#3B2A1E] tracking-tight">Pelanggan</h1>
          <p className="text-sm text-[#7A6A5C] mt-1">{totalCustomers} pelanggan &middot; {totalRentals} total sewa</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-2.5 rounded-xl border border-[#D6B477]/30 hover:bg-[#F2ECB6]/30 text-[#7A6A5C] transition-all">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={openAdd} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98]">
            <Plus className="w-4 h-4" />Tambah Pelanggan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44]/20 to-[#D6B477]/20 flex items-center justify-center">
              <User className="w-5 h-5 text-[#A96F44]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#A96F44] uppercase tracking-wider">Total Pelanggan</p>
              <p className="text-2xl font-bold text-[#3B2A1E] mt-0.5">{totalCustomers}</p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D6B477]/20 to-[#F2ECB6]/40 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-[#D6B477]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#D6B477] uppercase tracking-wider">Total Sewa</p>
              <p className="text-2xl font-bold text-[#3B2A1E] mt-0.5">{totalRentals}</p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F2ECB6]/50 to-[#A96F44]/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#A96F44]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#7A6A5C] uppercase tracking-wider">Rata-rata Sewa</p>
              <p className="text-2xl font-bold text-[#3B2A1E] mt-0.5">{totalCustomers > 0 ? (totalRentals / totalCustomers).toFixed(1) : 0}x</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C]" />
        <input
          type="text"
          placeholder="Cari pelanggan..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6B477]/30 glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 transition-all"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="glass rounded-2xl p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#D6B477]/30" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-28 bg-[#D6B477]/30 rounded" />
                  <div className="h-3 w-20 bg-[#F2ECB6]/50 rounded" />
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="h-3 w-40 bg-[#F2ECB6]/50 rounded" />
                <div className="h-3 w-32 bg-[#F2ECB6]/50 rounded" />
              </div>
              <div className="pt-3 border-t border-[#D6B477]/20 flex justify-between">
                <div className="h-3 w-16 bg-[#F2ECB6]/50 rounded" />
                <div className="h-3 w-12 bg-[#D6B477]/30 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="glass rounded-2xl p-12 flex flex-col items-center justify-center gap-4 animate-fade-in">
          <div className="w-14 h-14 rounded-full bg-[#A96F44]/10 flex items-center justify-center">
            <User className="w-7 h-7 text-[#A96F44]" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-semibold text-[#A96F44]">{error}</p>
            <p className="text-xs text-[#7A6A5C]">Periksa koneksi Anda dan coba lagi</p>
          </div>
          <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all">
            <RefreshCw className="w-3.5 h-3.5" />Coba Lagi
          </button>
        </div>
      ) : customers.length === 0 ? (
        <div className="glass rounded-2xl p-12 flex flex-col items-center justify-center gap-4 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#A96F44]/20 to-[#D6B477]/20 flex items-center justify-center">
            <User className="w-8 h-8 text-[#A96F44]" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-base font-semibold text-[#3B2A1E]">{search ? 'Tidak Ada Hasil' : 'Belum Ada Pelanggan'}</p>
            <p className="text-sm text-[#7A6A5C]">{search ? 'Coba gunakan kata kunci lain untuk mencari' : 'Mulai dengan menambahkan pelanggan baru'}</p>
          </div>
          {!search && (
            <button onClick={openAdd} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98]">
              <Plus className="w-4 h-4" />Tambah Pelanggan
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c, idx) => (
            <div
              key={c.id}
              className={'group glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-' + Math.min(idx + 1, 4)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center text-white font-bold text-lg shadow-md shadow-[#A96F44]/20">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#3B2A1E]">{c.name}</h3>
                    <p className="text-xs text-[#7A6A5C]">{c.phone}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-[#F2ECB6]/40 text-[#7A6A5C] hover:text-[#A96F44] transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded-lg hover:bg-[#A96F44]/10 text-[#7A6A5C] hover:text-[#A96F44] transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {c.email && (
                  <div className="flex items-center gap-2 text-xs text-[#7A6A5C]">
                    <Mail className="w-3.5 h-3.5 text-[#D6B477] shrink-0" />
                    <span className="truncate">{c.email}</span>
                  </div>
                )}
                {c.address && (
                  <div className="flex items-center gap-2 text-xs text-[#7A6A5C]">
                    <MapPin className="w-3.5 h-3.5 text-[#D6B477] shrink-0" />
                    <span className="truncate">{c.address}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#D6B477]/20 flex items-center justify-between">
                <span className="text-xs text-[#7A6A5C] font-medium">{c._count?.rentals || 0} sewa</span>
                <button onClick={() => viewDetail(c)} className="text-xs font-semibold text-[#A96F44] hover:text-[#D6B477] transition-colors">Detail &rarr;</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Pelanggan' : 'Tambah Pelanggan'}>
        <div className="space-y-5">
          {errors.submit && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#E07060]/30 text-sm text-[#C46050]">{errors.submit}</div>
          )}
          <Field label="Nama" required error={errors.name}>
            <input value={form.name} onChange={e => { setForm({...form, name: e.target.value}); setErrors(p => ({...p, name: ''})) }} className="w-full h-11 px-4 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 focus:bg-white transition-all" placeholder="Nama pelanggan" />
          </Field>
          <Field label="Telepon" required error={errors.phone}>
            <input value={form.phone} onChange={e => { setForm({...form, phone: e.target.value}); setErrors(p => ({...p, phone: ''})) }} className="w-full h-11 px-4 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 focus:bg-white transition-all" placeholder="08xxxxxxxxxx" />
          </Field>
          <Field label="Email" error={errors.email}>
            <input value={form.email} onChange={e => { setForm({...form, email: e.target.value}); setErrors(p => ({...p, email: ''})) }} className="w-full h-11 px-4 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 focus:bg-white transition-all" placeholder="email@example.com" />
          </Field>
          <Field label="Alamat">
            <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 focus:bg-white transition-all resize-none" rows={2} placeholder="Alamat lengkap" />
          </Field>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all">Batal</button>
            <button onClick={save} disabled={saving} className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2">
              {saving ? <><RefreshCw className="w-4 h-4 animate-spin" /> Menyimpan...</> : edit ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={detailModal} onClose={() => setDetailModal(false)} title={'Detail ' + (detailCustomer?.name || '')} maxWidth="max-w-xl">
        {detailCustomer && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-xl glass border border-[#D6B477]/20">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center text-white font-bold text-xl shadow-md shadow-[#A96F44]/20 shrink-0">
                {detailCustomer.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-semibold text-[#3B2A1E] text-lg">{detailCustomer.name}</h3>
                <p className="text-sm text-[#7A6A5C]">{detailCustomer.phone}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {detailCustomer.email && (
                <div className="glass rounded-xl p-3 border border-[#D6B477]/10">
                  <p className="text-xs text-[#7A6A5C]">Email</p>
                  <p className="font-medium text-[#3B2A1E] mt-0.5 break-all">{detailCustomer.email}</p>
                </div>
              )}
              {detailCustomer.address && (
                <div className="glass rounded-xl p-3 border border-[#D6B477]/10">
                  <p className="text-xs text-[#7A6A5C]">Alamat</p>
                  <p className="font-medium text-[#3B2A1E] mt-0.5">{detailCustomer.address}</p>
                </div>
              )}
              <div className="glass rounded-xl p-3 border border-[#D6B477]/10">
                <p className="text-xs text-[#7A6A5C]">Bergabung</p>
                <p className="font-medium text-[#3B2A1E] mt-0.5">{formatDate(detailCustomer.createdAt)}</p>
              </div>
              <div className="glass rounded-xl p-3 border border-[#D6B477]/10">
                <p className="text-xs text-[#7A6A5C]">Total Sewa</p>
                <p className="font-medium text-[#3B2A1E] mt-0.5">{detailCustomer._count?.rentals || 0}x</p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#3B2A1E] mb-3 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#A96F44]" />Riwayat Sewa
              </h4>
              {customerRentals.length === 0 ? (
                <div className="glass rounded-xl p-6 text-center border border-[#D6B477]/10">
                  <p className="text-sm text-[#7A6A5C]">Belum ada sewa</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {customerRentals.map(r => (
                    <div key={r.id} className="flex items-center justify-between p-3 rounded-xl glass border border-[#D6B477]/10 hover:border-[#D6B477]/30 transition-all">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#3B2A1E]">{r.orderNumber}</p>
                        <p className="text-xs text-[#7A6A5C] mt-0.5">{formatDate(r.startDate)} - {formatDate(r.endDate)}</p>
                      </div>
                      <div className="text-right shrink-0 ml-3">
                        <StatusBadge status={r.status} />
                        <p className="text-xs font-semibold text-[#3B2A1E] mt-1">{formatCurrency(r.totalAmount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Hapus Pelanggan" maxWidth="max-w-sm">
        {deleteTarget && (
          <div className="text-center py-2">
            <div className="w-14 h-14 rounded-2xl bg-[#FDF6F0] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-[#A96F44]" />
            </div>
            <p className="text-sm text-[#7A6A5C]">
              Apakah Anda yakin ingin menghapus <strong className="text-[#3B2A1E]">{deleteTarget.name}</strong>?
              Semua data terkait akan ikut terhapus.
            </p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all">Batal</button>
              <button onClick={confirmDelete} disabled={deleting} className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#7A6A5C] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2">Hapus</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}


