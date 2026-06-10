import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Package, Grid, TrendingUp, RefreshCw, Layers, AlertCircle, Loader2 } from 'lucide-react'
import { api } from '../lib/api'
import Modal from '../components/Modal'
import Field from '../components/Field'
import { validateCategory, type FieldErrors } from '../lib/validation'

interface Category {
  id: string
  name: string
  description?: string
  _count?: { items: number }
}

const GRADIENT_COLORS = [
  { border: 'border-l-[#A96F44]', from: 'from-[#A96F44]', to: 'to-[#C8915A]', badge: 'bg-[#A96F44]/10 text-[#A96F44]', light: 'bg-[#A96F44]/5', icon: 'text-[#A96F44]' },
  { border: 'border-l-[#D6B477]', from: 'from-[#D6B477]', to: 'to-[#E2C48A]', badge: 'bg-[#D6B477]/10 text-[#D6B477]', light: 'bg-[#D6B477]/5', icon: 'text-[#D6B477]' },
  { border: 'border-l-[#B87D4E]', from: 'from-[#B87D4E]', to: 'to-[#D6B477]', badge: 'bg-[#B87D4E]/10 text-[#B87D4E]', light: 'bg-[#B87D4E]/5', icon: 'text-[#B87D4E]' },
  { border: 'border-l-[#C8915A]', from: 'from-[#C8915A]', to: 'to-[#F2ECB6]', badge: 'bg-[#C8915A]/10 text-[#C8915A]', light: 'bg-[#C8915A]/5', icon: 'text-[#C8915A]' },
  { border: 'border-l-[#E2C48A]', from: 'from-[#E2C48A]', to: 'to-[#A96F44]', badge: 'bg-[#E2C48A]/10 text-[#B87D4E]', light: 'bg-[#E2C48A]/5', icon: 'text-[#E2C48A]' },
]

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [modal, setModal] = useState(false)
  const [edit, setEdit] = useState<Category | null>(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.getCategories()
      setCategories(data)
    } catch {
      setError('Gagal memuat data kategori')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEdit(null)
    setErrors({})
    setForm({ name: '', description: '' })
    setModal(true)
  }

  const openEdit = (c: Category) => {
    setEdit(c)
    setErrors({})
    setForm({ name: c.name, description: c.description || '' })
    setModal(true)
  }

  const save = async () => {
    const v = validateCategory(form)
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setSaving(true)
    try {
      if (edit) {
        await api.updateCategory(edit.id, { name: form.name, description: form.description })
      } else {
        await api.createCategory({ name: form.name, description: form.description })
      }
      setModal(false)
      await load()
    } catch (e: any) {
      setError(e.message || 'Gagal menyimpan kategori')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deleteCategory(deleteTarget.id)
      setDeleteTarget(null)
      await load()
    } catch (e: any) {
      setError(e.message || 'Gagal menghapus kategori')
    } finally {
      setDeleting(false)
    }
  }

  const maxItems = Math.max(...categories.map(c => c._count?.items || 0), 1)
  const totalItems = categories.reduce((sum, c) => sum + (c._count?.items || 0), 0)
  const avgItems = categories.length > 0 ? (totalItems / categories.length).toFixed(1) : '0'

  return (
    <div className="animate-fade-in space-y-6">
      <div className="glass rounded-2xl p-6 card-hover">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-lg shadow-[#A96F44]/20 shrink-0">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-2xl font-bold text-[#3B2A1E] tracking-tight">Kategori</h1>
              <p className="text-sm text-[#7A6A5C]">
                {loading ? 'Memuat...' : categories.length + ' kategori \u00B7 ' + totalItems + ' barang'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={load}
              disabled={loading}
              className="p-2.5 rounded-xl border border-[#D6B477]/30 bg-white/80 hover:bg-[#F2ECB6]/30 text-[#7A6A5C] hover:text-[#A96F44] transition-all disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw className={'w-4 h-4' + (loading ? ' animate-spin' : '')} />
            </button>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              Tambah Kategori
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A96F44]/20 to-[#D6B477]/20 flex items-center justify-center">
              <Grid className="w-5 h-5 text-[#A96F44]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#A96F44] uppercase tracking-wider">Total Kategori</p>
              <p className="text-2xl font-bold text-[#3B2A1E] mt-0.5">
                {loading ? <span className="inline-block w-8 h-6 bg-[#D6B477]/20 rounded animate-pulse align-middle" /> : categories.length}
              </p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D6B477]/20 to-[#F2ECB6]/40 flex items-center justify-center">
              <Package className="w-5 h-5 text-[#D6B477]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#D6B477] uppercase tracking-wider">Total Barang</p>
              <p className="text-2xl font-bold text-[#3B2A1E] mt-0.5">
                {loading ? <span className="inline-block w-8 h-6 bg-[#D6B477]/20 rounded animate-pulse align-middle" /> : totalItems}
              </p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 card-hover animate-fade-in animate-fade-in-delay-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F2ECB6]/50 to-[#A96F44]/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#A96F44]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#7A6A5C] uppercase tracking-wider">Rata-rata per Kategori</p>
              <p className="text-2xl font-bold text-[#3B2A1E] mt-0.5">
                {loading ? <span className="inline-block w-8 h-6 bg-[#D6B477]/20 rounded animate-pulse align-middle" /> : avgItems}
              </p>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="glass rounded-2xl p-5 border-l-4 border-l-[#D6B477]/30 animate-pulse">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#D6B477]/30" />
                <div className="w-16 h-6 bg-[#D6B477]/30 rounded-full" />
              </div>
              <div className="h-5 w-28 bg-[#D6B477]/30 rounded mb-3" />
              <div className="h-3 w-20 bg-[#F2ECB6]/50 rounded mb-4" />
              <div className="h-2 w-full bg-[#D6B477]/15 rounded-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="glass rounded-2xl p-12 flex flex-col items-center justify-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#A96F44]/10 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-[#A96F44]" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-semibold text-[#A96F44]">{error}</p>
            <p className="text-xs text-[#7A6A5C]">Periksa koneksi Anda dan coba lagi</p>
          </div>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Coba Lagi
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="glass rounded-2xl p-12 flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#A96F44]/20 to-[#D6B477]/20 flex items-center justify-center">
            <Grid className="w-8 h-8 text-[#A96F44]" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-base font-semibold text-[#3B2A1E]">Belum Ada Kategori</p>
            <p className="text-sm text-[#7A6A5C]">Buat kategori pertama untuk mulai mengelompokkan barang</p>
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-[#A96F44]/25 active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Buat Kategori
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((category, idx) => {
            const g = GRADIENT_COLORS[idx % GRADIENT_COLORS.length]
            const pct = maxItems > 0 ? ((category._count?.items || 0) / maxItems) * 100 : 0
            const delIdx = Math.min(idx + 1, 4)

            return (
              <div
                key={category.id}
                className={'group glass rounded-2xl p-5 border-l-4 ' + g.border + ' card-hover relative overflow-hidden animate-fade-in animate-fade-in-delay-' + delIdx}
              >
                <div
                  className={'absolute inset-0 ' + g.light + ' opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none'}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={'w-11 h-11 rounded-xl bg-gradient-to-br ' + g.from + ' ' + g.to + ' flex items-center justify-center shadow-lg shadow-[#A96F44]/10'}
                    >
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
                      <button
                        onClick={() => openEdit(category)}
                        className="p-1.5 rounded-lg hover:bg-[#F2ECB6]/40 text-[#7A6A5C] hover:text-[#A96F44] transition-colors"
                        title="Edit kategori"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(category)}
                        className="p-1.5 rounded-lg hover:bg-[#A96F44]/10 text-[#7A6A5C] hover:text-[#A96F44] transition-colors"
                        title="Hapus kategori"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className={'font-semibold text-[#3B2A1E] group-hover:text-[#A96F44] transition-colors'}>
                    {category.name}
                  </h3>

                  {category.description && (
                    <p className="text-xs text-[#7A6A5C] mt-1 line-clamp-2 leading-relaxed">
                      {category.description}
                    </p>
                  )}

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#7A6A5C] font-medium">
                        {category._count?.items || 0} barang
                      </span>
                      <span className={'text-xs font-semibold ' + g.badge + ' px-2 py-0.5 rounded-full'}>
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#D6B477]/15 rounded-full overflow-hidden">
                      <div
                        className={'h-full rounded-full bg-gradient-to-r ' + g.from + ' ' + g.to + ' transition-all duration-700 ease-out'}
                        style={{ width: pct + '%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => { if (!saving) setModal(false) }}
        title={edit ? 'Edit Kategori' : 'Tambah Kategori'}
      >
        <div className="space-y-5">
          {errors.submit && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#E07060]/30 text-sm text-[#C46050]">{errors.submit}</div>
          )}
          <Field label="Nama Kategori" required error={errors.name}>
            <input
              value={form.name}
              onChange={e => { setForm({ ...form, name: e.target.value }); setErrors(p => ({...p, name: ''})) }}
              className="w-full h-11 px-4 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 focus:bg-white transition-all"
              placeholder="cth. Elektronik, Furniture, dll."
              autoFocus
            />
          </Field>

          <Field label="Deskripsi">
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm text-[#3B2A1E] placeholder-[#7A6A5C]/60 focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44]/40 focus:bg-white transition-all resize-none"
              rows={3}
              placeholder="Deskripsi singkat kategori (opsional)"
            />
          </Field>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setModal(false)}
              disabled={saving}
              className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all disabled:opacity-50"
            >
              Batal
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-[#A96F44]/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyimpan...
                </>
              ) : edit ? (
                'Simpan Perubahan'
              ) : (
                'Tambah Kategori'
              )}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={deleteTarget !== null}
        onClose={() => { if (!deleting) setDeleteTarget(null) }}
        title="Hapus Kategori"
        maxWidth="max-w-sm"
      >
        <div className="space-y-5">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#A96F44]/10 flex items-center justify-center">
              <Trash2 className="w-7 h-7 text-[#A96F44]" />
            </div>
            <div>
              <p className="text-sm text-[#7A6A5C]">
                Apakah Anda yakin ingin menghapus kategori
              </p>
              <p className="text-sm font-semibold text-[#3B2A1E] mt-1">
                &ldquo;{deleteTarget?.name}&rdquo;?
              </p>
              <p className="text-xs text-[#7A6A5C] mt-2">
                Barang dalam kategori ini tidak akan terhapus, tetapi tidak akan memiliki kategori.
              </p>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="flex-1 h-11 rounded-xl border border-[#D6B477]/30 bg-white/80 text-sm font-medium text-[#3B2A1E] hover:bg-[#F2ECB6]/30 transition-all disabled:opacity-50"
            >
              Batal
            </button>
            <button
              onClick={confirmDelete}
              disabled={deleting}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#7A6A5C] text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-[#A96F44]/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menghapus...
                </>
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
