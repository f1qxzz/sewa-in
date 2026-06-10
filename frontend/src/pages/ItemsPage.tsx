import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Car, Tag, DollarSign, Eye, Package, RefreshCw, AlertTriangle } from 'lucide-react'
import { api } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import Field from '../components/Field'
import { formatCurrency, formatDate } from '../lib/utils'
import { validateItem, type FieldErrors } from '../lib/validation'

interface Item { id: string; name: string; brand?: string; model?: string; plateNumber?: string; dailyRate: number; deposit?: number; status: string; category?: { id: string; name: string }; categoryId: string; createdAt: string }
interface Category { id: string; name: string }
interface Mnt { id: string; date: string; description: string; cost: number; type: string }

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [modal, setModal] = useState(false)
  const [edit, setEdit] = useState<Item | null>(null)
  const [detailModal, setDetailModal] = useState(false)
  const [detailItem, setDetailItem] = useState<Item | null>(null)
  const [itemMaintenance, setItemMaintenance] = useState<Mnt[]>([])
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null)

  const initForm = { name: '', categoryId: '', brand: '', model: '', year: '', plateNumber: '', serialNumber: '', description: '', dailyRate: '', deposit: '', status: 'AVAILABLE' }
  const [form, setForm] = useState(initForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [d, cats] = await Promise.all([
        api.getItems({ q: search || undefined, categoryId: filterCat || undefined, status: filterStatus || undefined }),
        api.getCategories()
      ])
      setItems(d); setCategories(cats)
    } catch { setError('Gagal memuat data') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [search, filterCat, filterStatus])

  const openAdd = () => { setEdit(null); setErrors({}); setForm(initForm); setModal(true) }
  const openEdit = (i: Item) => { setEdit(i); setErrors({}); setForm({ name: i.name, categoryId: i.categoryId, brand: i.brand || '', model: i.model || '', year: i.year ? String(i.year) : '', plateNumber: i.plateNumber || '', serialNumber: i.serialNumber || '', description: i.description || '', dailyRate: String(i.dailyRate), deposit: i.deposit ? String(i.deposit) : '', status: i.status }); setModal(true) }

  const save = async () => {
    const v = validateItem(form)
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setSaving(true)
    try {
      const data = { ...form, year: form.year ? Number(form.year) : undefined, dailyRate: Number(form.dailyRate), deposit: form.deposit ? Number(form.deposit) : undefined }
      if (edit) await api.updateItem(edit.id, data)
      else await api.createItem(data)
      setModal(false); load()
    } catch (e: any) { setErrors({ submit: e.message }) }
    finally { setSaving(false) }
  }

  const handleDeleteItem = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deleteItem(deleteTarget.id); setDeleteTarget(null); load()
    } catch (e: any) { setError(e.message) }
    finally { setDeleting(false) }
  }

  const viewDetail = async (item: Item) => {
    setDetailItem(item)
    try {
      const mnt = await api.getMaintenance()
      setItemMaintenance(mnt.filter((m: any) => m.itemId === item.id || m.item?.id === item.id))
    } catch { setItemMaintenance([]) }
    setDetailModal(true)
  }

  const statusSummary = {
    AVAILABLE: items.filter(i => i.status === 'AVAILABLE').length,
    RENTED: items.filter(i => i.status === 'RENTED').length,
    MAINTENANCE: items.filter(i => i.status === 'MAINTENANCE').length,
  }
  const totalValue = items.reduce((s, i) => s + i.dailyRate, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient tracking-tight">Barang</h1>
          <p className="text-sm text-[#7A6A5C] mt-1.5">{items.length} barang  -  Total value {formatCurrency(totalValue)}/hari</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-2.5 rounded-xl glass text-[#7A6A5C] hover:text-[#3B2A1E] transition-all hover:shadow-md">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={openAdd} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8C5A36] hover:to-[#B89450] transition-all shadow-lg shadow-[#A96F44]/20 hover:shadow-xl">
            <Plus className="w-4 h-4" />Tambah Barang
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-[#704728] text-xs font-semibold border border-[rgba(169,111,68,0.25)] shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#A96F44]" />{statusSummary.AVAILABLE} Tersedia
        </span>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-[#9A7830] text-xs font-semibold border border-[rgba(214,180,119,0.3)] shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#D6B477]" />{statusSummary.RENTED} Disewa
        </span>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-[#A07020] text-xs font-semibold border border-[rgba(196,138,48,0.3)] shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#C48A30]" />{statusSummary.MAINTENANCE} Perawatan
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-xl glass p-4 animate-fade-in animate-fade-in-delay-1">
          <p className="text-[10px] text-[#A96F44] font-semibold uppercase tracking-wider">Tersedia</p>
          <p className="text-2xl font-bold text-[#3B2A1E] mt-1">{statusSummary.AVAILABLE}</p>
        </div>
        <div className="rounded-xl glass p-4 animate-fade-in animate-fade-in-delay-2">
          <p className="text-[10px] text-[#D6B477] font-semibold uppercase tracking-wider">Disewa</p>
          <p className="text-2xl font-bold text-[#3B2A1E] mt-1">{statusSummary.RENTED}</p>
        </div>
        <div className="rounded-xl glass p-4 animate-fade-in animate-fade-in-delay-3">
          <p className="text-[10px] text-[#C48A30] font-semibold uppercase tracking-wider">Perawatan</p>
          <p className="text-2xl font-bold text-[#3B2A1E] mt-1">{statusSummary.MAINTENANCE}</p>
        </div>
        <div className="rounded-xl glass p-4 animate-fade-in animate-fade-in-delay-4">
          <p className="text-[10px] text-[#D6B477] font-semibold uppercase tracking-wider">Total Value/hari</p>
          <p className="text-2xl font-bold text-[#3B2A1E] mt-1">{formatCurrency(totalValue)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C]" />
          <input type="text" placeholder="Cari barang..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30">
          <option value="">Semua Kategori</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30">
          <option value="">Semua Status</option>
          <option value="AVAILABLE">Tersedia</option>
          <option value="RENTED">Disewa</option>
          <option value="MAINTENANCE">Perawatan</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="glass rounded-2xl p-5 animate-pulse">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#D6B477]/30" />
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-[#D6B477]/30 rounded" />
                    <div className="h-3 w-16 bg-[#F2ECB6]/50 rounded" />
                  </div>
                </div>
                <div className="h-5 w-16 bg-[#D6B477]/30 rounded-full" />
              </div>
              <div className="space-y-2 mb-4">
                <div className="h-3 w-32 bg-[#F2ECB6]/50 rounded" />
                <div className="h-3 w-28 bg-[#F2ECB6]/50 rounded" />
                <div className="h-3 w-36 bg-[#F2ECB6]/50 rounded" />
              </div>
              <div className="pt-3 border-t border-[#D6B477]/20 flex justify-between">
                <div className="h-3 w-12 bg-[#D6B477]/30 rounded" />
                <div className="h-3 w-16 bg-[#F2ECB6]/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-sm text-[#C46050] bg-[#FEF2F2]/60 inline-block px-5 py-2.5 rounded-xl border border-[#E07060]/30">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-[#D6B477]/50 mx-auto mb-4" />
          <p className="text-sm text-[#7A6A5C]/60">{search || filterCat || filterStatus ? 'Tidak ada barang ditemukan' : 'Belum ada barang'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.id} className="group glass rounded-2xl p-5 card-hover animate-fade-in">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-md shadow-[#A96F44]/20">
                    <Car className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#3B2A1E] text-sm">{item.name}</h3>
                    {item.brand && <p className="text-[10px] text-[#7A6A5C]/70">{item.brand}{item.model ? ` ${item.model}` : ''}</p>}
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="space-y-1.5 mb-4 text-xs">
                {item.category && <div className="flex items-center gap-1.5 text-[#7A6A5C]/80"><Tag className="w-3 h-3" />{item.category.name}</div>}
                {item.plateNumber && <div className="flex items-center gap-1.5 text-[#7A6A5C]/80"><Car className="w-3 h-3" />{item.plateNumber}</div>}
                <div className="flex items-center gap-1.5 text-[#7A6A5C]/80"><DollarSign className="w-3 h-3" />{formatCurrency(item.dailyRate)}/hari</div>
              </div>

              <div className="pt-3 border-t border-[rgba(169,111,68,0.2)] flex items-center justify-between">
                <button onClick={() => viewDetail(item)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A96F44] hover:text-[#8C5A36] transition-colors">
                  <Eye className="w-3.5 h-3.5" /> Detail
                </button>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-[#F5E6D8]/60 text-[#7A6A5C] hover:text-[#A96F44] transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setDeleteTarget(item)} className="p-1.5 rounded-lg hover:bg-[#FEF2F2] text-[#C46050] hover:text-[#C46050] transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Barang' : 'Tambah Barang'} maxWidth="max-w-xl">
        <div className="grid grid-cols-2 gap-4">
          {errors.submit && (
            <div className="col-span-2 p-3 rounded-xl bg-[#FEF2F2] border border-[#E07060]/30 text-sm text-[#C46050]">{errors.submit}</div>
          )}
          <div className="col-span-2">
            <Field label="Nama" required error={errors.name}>
              <input value={form.name} onChange={e => { setForm({...form, name: e.target.value}); setErrors(p => ({...p, name: ''})) }} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
            </Field>
          </div>
          <Field label="Kategori" required error={errors.categoryId}>
            <select value={form.categoryId} onChange={e => { setForm({...form, categoryId: e.target.value}); setErrors(p => ({...p, categoryId: ''})) }} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30"><option value="">Pilih</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </Field>
          <Field label="Status">
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30">
              <option value="AVAILABLE">Tersedia</option><option value="RENTED">Disewa</option><option value="MAINTENANCE">Perawatan</option><option value="RETIRED">Pensiun</option></select>
          </Field>
          <Field label="Merek">
            <input value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
          </Field>
          <Field label="Model">
            <input value={form.model} onChange={e => setForm({...form, model: e.target.value})} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
          </Field>
          <Field label="Tarif Harian" required error={errors.dailyRate}>
            <input type="number" value={form.dailyRate} onChange={e => { setForm({...form, dailyRate: e.target.value}); setErrors(p => ({...p, dailyRate: ''})) }} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
          </Field>
          <Field label="Deposit">
            <input type="number" value={form.deposit} onChange={e => setForm({...form, deposit: e.target.value})} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
          </Field>
          <div className="col-span-2">
            <Field label="Plat Nomor / Serial">
              <input value={form.plateNumber} onChange={e => setForm({...form, plateNumber: e.target.value})} className="w-full px-3 py-2 rounded-xl glass text-sm text-[#3B2A1E] placeholder-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30" />
            </Field>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all">Batal</button>
            <button onClick={save} disabled={saving} className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2">
              {saving ? <><RefreshCw className="w-4 h-4 animate-spin" /> Menyimpan...</> : edit ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={detailModal} onClose={() => setDetailModal(false)} title={`Detail ${detailItem?.name || ''}`} maxWidth="max-w-xl">
        {detailItem && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-xl glass border border-[rgba(169,111,68,0.2)]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-md shadow-[#A96F44]/20 shrink-0">
                <Car className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-[#3B2A1E]">{detailItem.name}</h3>
                <div className="flex items-center gap-2 mt-1.5"><StatusBadge status={detailItem.status} /></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {detailItem.category && <div><p className="text-xs text-[#7A6A5C]/70">Kategori</p><p className="font-medium text-[#3B2A1E]">{detailItem.category.name}</p></div>}
              <div><p className="text-xs text-[#7A6A5C]/70">Tarif Harian</p><p className="font-medium text-[#3B2A1E]">{formatCurrency(detailItem.dailyRate)}</p></div>
              {detailItem.brand && <div><p className="text-xs text-[#7A6A5C]/70">Merek</p><p className="font-medium text-[#3B2A1E]">{detailItem.brand}</p></div>}
              {detailItem.plateNumber && <div><p className="text-xs text-[#7A6A5C]/70">Plat Nomor</p><p className="font-medium text-[#3B2A1E]">{detailItem.plateNumber}</p></div>}
              {detailItem.deposit && <div><p className="text-xs text-[#7A6A5C]/70">Deposit</p><p className="font-medium text-[#3B2A1E]">{formatCurrency(detailItem.deposit)}</p></div>}
            </div>
            <div><h4 className="text-sm font-semibold text-[#3B2A1E] mb-3">Riwayat Perawatan</h4>
              {itemMaintenance.length === 0 ? <p className="text-sm text-[#7A6A5C]/60">Belum ada perawatan</p> : (
                <div className="space-y-2">{itemMaintenance.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-3 rounded-xl glass border border-[rgba(169,111,68,0.1)]">
                    <div><p className="text-sm font-medium text-[#3B2A1E]">{m.description}</p>
                      <p className="text-xs text-[#7A6A5C]/60 mt-0.5">{formatDate(m.date)}</p></div>
                    <div className="text-right"><span className="text-xs font-semibold text-[#704728]">{formatCurrency(m.cost)}</span></div>
                  </div>
                ))}</div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Hapus Barang" maxWidth="max-w-sm">
        {deleteTarget && (
          <div className="text-center py-2">
            <div className="w-14 h-14 rounded-2xl bg-[#FDF6F0] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-[#A96F44]" />
            </div>
            <p className="text-sm text-[#7A6A5C]">
              Apakah Anda yakin ingin menghapus <strong className="text-[#3B2A1E]">{deleteTarget.name}</strong>?
            </p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all">Batal</button>
              <button onClick={handleDeleteItem} disabled={deleting} className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#7A6A5C] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2">Hapus</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
