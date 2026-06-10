import { useEffect, useState } from 'react'
import { Plus, Search, Wrench, Trash2, Calendar, Tag, DollarSign, RefreshCw, Clock, AlertCircle, Settings } from 'lucide-react'
import { api } from '../lib/api'
import Modal from '../components/Modal'
import Field from '../components/Field'
import { formatCurrency, formatDate } from '../lib/utils'
import { validateMaintenance, type FieldErrors } from '../lib/validation'

interface MaintenanceItem {
  id: string
  name: string
  plateNumber?: string
}

interface Maintenance {
  id: string
  item?: MaintenanceItem
  description: string
  date: string
  cost: number
  type: 'REPAIR' | 'SERVICE' | 'CLEANING' | 'INSPECTION'
  notes?: string
}

type MaintenanceType = Maintenance['type']

interface FormState {
  itemId: string
  description: string
  date: string
  cost: string
  type: MaintenanceType
  notes: string
}

const TYPE_CONFIG: Record<MaintenanceType, {
  label: string
  bg: string
  text: string
  border: string
  dot: string
  icon: typeof Wrench
}> = {
  REPAIR:    { label: 'Perbaikan',   bg: 'bg-[#FDF6F0]',    text: 'text-[#A96F44]', border: 'border-[#A96F44]/20', dot: 'bg-[#A96F44]',  icon: Wrench },
  SERVICE:   { label: 'Servis',      bg: 'bg-[#FFFBF0]',    text: 'text-[#D6B477]', border: 'border-[#D6B477]/20', dot: 'bg-[#D6B477]', icon: Settings },
  CLEANING:  { label: 'Pembersihan', bg: 'bg-[#F8F3E8]',    text: 'text-[#7A6A5C]', border: 'border-[#F2ECB6]/30', dot: 'bg-[#F2ECB6]', icon: RefreshCw },
  INSPECTION:{ label: 'Inspeksi',    bg: 'bg-[#FDF6F0]',    text: 'text-[#A96F44]', border: 'border-[#D6B477]/20', dot: 'bg-[#D6B477]', icon: AlertCircle },
}

const INITIAL_FORM: FormState = {
  itemId: '',
  description: '',
  date: new Date().toISOString().slice(0, 10),
  cost: '',
  type: 'REPAIR',
  notes: '',
}

export default function MaintenancePage() {
  const [records, setRecords] = useState<Maintenance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [items, setItems] = useState<MaintenanceItem[]>([])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingRecord, setDeletingRecord] = useState<Maintenance | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchRecords = async (q?: string) => {
    setLoading(true)
    setError('')
    try {
      const data: Maintenance[] = await api.getMaintenance(q)
      setRecords(data ?? [])
    } catch {
      setError('Gagal memuat data perawatan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRecords(search) }, [search])

  const fetchItems = async () => {
    const all: MaintenanceItem[] = await api.getItems({})
    setItems(all ?? [])
  }

  const openAddModal = async () => {
    setEditingId(null)
    setForm(INITIAL_FORM)
    setErrors({})
    try {
      await fetchItems()
      setModalOpen(true)
    } catch {
      setError('Gagal memuat data barang')
    }
  }

  const openEditModal = async (record: Maintenance) => {
    setEditingId(record.id)
    setErrors({})
    setForm({
      itemId: record.item?.id ?? '',
      description: record.description,
      date: record.date ? new Date(record.date).toISOString().slice(0, 10) : '',
      cost: String(record.cost),
      type: record.type,
      notes: record.notes ?? '',
    })
    try {
      await fetchItems()
      setModalOpen(true)
    } catch {
      setError('Gagal memuat data barang')
    }
  }

  const handleSave = async () => {
    const errs = validateMaintenance({ itemId: form.itemId, description: form.description, cost: form.cost })
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setSaving(true)
    try {
      const payload = {
        itemId: form.itemId,
        description: form.description,
        date: new Date(form.date).toISOString(),
        cost: Number(form.cost),
        type: form.type,
        notes: form.notes || undefined,
      }
      if (editingId) {
        await api.updateMaintenance(editingId, payload)
      } else {
        await api.createMaintenance(payload)
      }
      setModalOpen(false)
      fetchRecords(search)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const openDeleteModal = (record: Maintenance) => {
    setDeletingRecord(record)
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deletingRecord) return
    setDeleting(true)
    try {
      await api.deleteMaintenance(deletingRecord.id)
      setDeleteOpen(false)
      setDeletingRecord(null)
      fetchRecords(search)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setDeleting(false)
    }
  }

  const totalCost = records.reduce((sum, r) => sum + r.cost, 0)
  const avgCost = records.length > 0 ? Math.round(totalCost / records.length) : 0
  const typeCounts = {
    REPAIR:    records.filter(r => r.type === 'REPAIR').length,
    SERVICE:   records.filter(r => r.type === 'SERVICE').length,
    CLEANING:  records.filter(r => r.type === 'CLEANING').length,
    INSPECTION: records.filter(r => r.type === 'INSPECTION').length,
  }
  const sorted = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  const getTypeConfig = (type: string) =>
    TYPE_CONFIG[type as MaintenanceType] ?? TYPE_CONFIG.REPAIR
  return (
    <div className="space-y-6 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-md shadow-[#A96F44]/30">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="text-gradient">Perawatan</span>
            </h1>
          </div>
          <p className="text-sm text-[#7A6A5C] ml-[44px]">
            {records.length} catatan &middot; Total {formatCurrency(totalCost)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchRecords(search)}
            className="p-2.5 rounded-xl glass text-[#7A6A5C] hover:text-[#A96F44] transition-all duration-200"
            title="Muat ulang"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8B5A36] hover:to-[#C4A366] shadow-lg shadow-[#A96F44]/30 transition-all duration-200 active:scale-[0.97]"
          >
            <Plus className="w-4 h-4" />
            Tambah Perawatan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="glass rounded-2xl p-5 card-hover animate-fade-in-delay-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A96F44]/10 to-[#D6B477]/10 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-[#A96F44]" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6A5C]">
              Total Biaya
            </span>
          </div>
          <p className="text-2xl font-bold text-[#3B2A1E]">{formatCurrency(totalCost)}</p>
          <p className="text-[11px] text-[#7A6A5C] mt-2">
            {records.length} transaksi tercatat
          </p>
        </div>

        <div className="glass rounded-2xl p-5 card-hover animate-fade-in-delay-2">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D6B477]/10 to-[#F2ECB6]/10 flex items-center justify-center">
              <Tag className="w-4 h-4 text-[#D6B477]" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6A5C]">
              Jumlah Perawatan
            </span>
          </div>
          <p className="text-2xl font-bold text-[#3B2A1E]">{records.length}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(Object.keys(TYPE_CONFIG) as MaintenanceType[]).map(type => {
              const count = typeCounts[type]
              if (count === 0) return null
              return (
                <span
                  key={type}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${TYPE_CONFIG[type].bg} ${TYPE_CONFIG[type].text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${TYPE_CONFIG[type].dot}`} />
                  {count} {TYPE_CONFIG[type].label}
                </span>
              )
            })}
            {Object.values(typeCounts).every(c => c === 0) && (
              <span className="text-[10px] text-[#7A6A5C] italic">Belum ada data</span>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-5 card-hover animate-fade-in-delay-3">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A96F44]/10 to-[#F2ECB6]/10 flex items-center justify-center">
              <Clock className="w-4 h-4 text-[#A96F44]" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6A5C]">
              Rata-rata Biaya
            </span>
          </div>
          <p className="text-2xl font-bold text-[#3B2A1E]">{formatCurrency(avgCost)}</p>
          <p className="text-[11px] text-[#7A6A5C] mt-2">
            Per catatan perawatan
          </p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
        <input
          type="text"
          placeholder="Cari perawatan..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="rounded-2xl glass p-5 animate-pulse"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#D6B477]/30" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 bg-[#D6B477]/30 rounded-lg w-1/3" />
                  <div className="h-3 bg-[#F2ECB6]/50 rounded-lg w-2/3" />
                  <div className="h-3 bg-[#F2ECB6]/50 rounded-lg w-1/4" />
                </div>
                <div className="text-right space-y-2">
                  <div className="h-4 bg-[#D6B477]/30 rounded-lg w-20 ml-auto" />
                  <div className="h-3 bg-[#F2ECB6]/50 rounded-lg w-16 ml-auto" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FDF6F0] flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-[#A96F44]" />
          </div>
          <p className="text-sm font-medium text-[#3B2A1E] mb-1">Gagal memuat data</p>
          <p className="text-xs text-[#7A6A5C] mb-4 text-center max-w-xs">{error}</p>
          <button
            onClick={() => fetchRecords(search)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDF6F0] text-[#A96F44] text-xs font-semibold hover:bg-[#FFFBF0] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Coba Lagi
          </button>
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FDF6F0] to-[#FFFBF0] flex items-center justify-center mb-4 border border-[#D6B477]/30">
            <Wrench className="w-7 h-7 text-[#A96F44]" />
          </div>
          <p className="text-sm font-medium text-[#3B2A1E] mb-1">
            {search
              ? 'Tidak ada hasil pencarian'
              : 'Belum ada catatan perawatan'}
          </p>
          <p className="text-xs text-[#7A6A5C] mb-5 text-center max-w-xs">
            {search
              ? 'Coba gunakan kata kunci lain untuk mencari'
              : 'Mulai dengan menambahkan perawatan baru untuk barang Anda'}
          </p>
          {!search && (
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-xs font-semibold hover:from-[#8B5A36] hover:to-[#C4A366] shadow-lg shadow-[#A96F44]/30 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Perawatan
            </button>
          )}
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-[19px] top-3 bottom-3 w-[2px] bg-gradient-to-b from-[#A96F44]/40 via-[#D6B477]/40 to-[#F2ECB6]/40 rounded-full" />

          <div className="space-y-4">
            {sorted.map((record, index) => {
              const typeCfg = getTypeConfig(record.type)
              const TypeIcon = typeCfg.icon
              return (
                <div
                  key={record.id}
                  className="relative flex items-start gap-4 animate-fade-in"
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  <div
                    className={`relative z-10 mt-1 w-[38px] h-[38px] rounded-xl flex items-center justify-center shrink-0 shadow-sm border-2 border-white ${typeCfg.bg}`}
                  >
                    <TypeIcon className={`w-4 h-4 ${typeCfg.text}`} />
                  </div>

                  <div className="flex-1 glass rounded-2xl p-4 card-hover min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[#3B2A1E] truncate max-w-[200px]">
                            {record.item?.name || '-'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${typeCfg.bg} ${typeCfg.text} ${typeCfg.border}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${typeCfg.dot}`} />
                            {typeCfg.label}
                          </span>
                        </div>

                        <p className="text-xs text-[#7A6A5C] mt-1.5 leading-relaxed line-clamp-2">
                          {record.description}
                        </p>

                        {record.notes && (
                          <p className="text-[11px] text-[#7A6A5C] mt-1.5 italic">
                            Catatan: {record.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 sm:text-right shrink-0">
                        <div>
                          <p className="text-sm font-bold text-[#3B2A1E]">
                            {formatCurrency(record.cost)}
                          </p>
                          <div className="flex items-center gap-1 mt-0.5 justify-end">
                            <Calendar className="w-3 h-3 text-[#7A6A5C]" />
                            <span className="text-[10px] text-[#7A6A5C]">
                              {formatDate(record.date)}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 ml-1">
                          <button
                            onClick={() => openEditModal(record)}
                            className="p-1.5 rounded-lg hover:bg-[#FDF6F0] text-[#7A6A5C] hover:text-[#A96F44] transition-colors"
                            title="Edit perawatan"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(record)}
                            className="p-1.5 rounded-lg hover:bg-[#FDF6F0] text-[#7A6A5C] hover:text-[#A96F44] transition-colors"
                            title="Hapus perawatan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setErrors({}) }}
        title={editingId ? 'Edit Perawatan' : 'Tambah Perawatan'}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <Field label="Barang" required error={errors.itemId}>
            <select
              value={form.itemId}
              onChange={e => { setForm(prev => ({ ...prev, itemId: e.target.value })); setErrors(p => ({...p, itemId: ''})) }}
              className="w-full px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
            >
              <option value="">Pilih barang...</option>
              {items.map(i => (
                <option key={i.id} value={i.id}>
                  {i.name}{i.plateNumber ? ` (${i.plateNumber})` : ''}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Deskripsi" required error={errors.description}>
            <input
              type="text"
              value={form.description}
              onChange={e => { setForm(prev => ({ ...prev, description: e.target.value })); setErrors(p => ({...p, description: ''})) }}
              placeholder="Jenis perawatan yang dilakukan"
              className="w-full px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Tanggal" error={errors.date}>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                <input
                  type="date"
                  value={form.date}
                  onChange={e => { setForm(prev => ({ ...prev, date: e.target.value })); setErrors(p => ({...p, date: ''})) }}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
                />
              </div>
            </Field>
            <Field label="Biaya" required error={errors.cost}>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                <input
                  type="number"
                  min={0}
                  value={form.cost}
                  onChange={e => { setForm(prev => ({ ...prev, cost: e.target.value })); setErrors(p => ({...p, cost: ''})) }}
                  placeholder="0"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Tipe" error={errors.type}>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] pointer-events-none" />
                <select
                  value={form.type}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      type: e.target.value as MaintenanceType,
                    }))
                  }
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
                >
                  {(Object.keys(TYPE_CONFIG) as MaintenanceType[]).map(type => (
                    <option key={type} value={type}>
                      {TYPE_CONFIG[type].label}
                    </option>
                  ))}
                </select>
              </div>
            </Field>
            <Field label="Catatan">
              <input
                type="text"
                value={form.notes}
                onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Opsional"
                className="w-full px-3 py-2.5 rounded-xl glass text-sm text-[#3B2A1E] placeholder:text-[#7A6A5C] focus:outline-none focus:ring-2 focus:ring-[#A96F44]/30 transition-all"
              />
            </Field>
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
              disabled={saving || !form.itemId || !form.description || !form.cost}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {saving ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Menyimpan...</>
              ) : editingId ? (
                'Simpan Perubahan'
              ) : (
                'Tambah Perawatan'
              )}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Hapus Perawatan"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FFFBF0] border border-[#A96F44]/20">
            <div className="w-9 h-9 rounded-lg bg-[#FDF6F0] flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4 text-[#A96F44]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#3B2A1E]">
                Hapus catatan perawatan?
              </p>
              <p className="text-xs text-[#7A6A5C] mt-0.5">
                {deletingRecord?.item?.name
                  ? `${deletingRecord.item.name} \u00B7 ${getTypeConfig(deletingRecord.type).label}`
                  : 'Tindakan ini tidak dapat dibatalkan'}
              </p>
            </div>
          </div>
          {deletingRecord?.description && (
            <p className="text-xs text-[#7A6A5C] px-1 line-clamp-2">
              &ldquo;{deletingRecord.description}&rdquo;
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setDeleteOpen(false)}
              className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#7A6A5C] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {deleting ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Menghapus...</>
              ) : (
                'Hapus'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
