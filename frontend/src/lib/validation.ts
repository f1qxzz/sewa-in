interface FieldErrors { [key: string]: string }

export type { FieldErrors }

export function validateCustomer(form: { name: string; phone: string; email: string }): FieldErrors {
  const e: FieldErrors = {}
  if (!form.name.trim()) e.name = 'Nama harus diisi'
  if (!form.phone.trim()) e.phone = 'Telepon harus diisi'
  else if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Minimal 10 digit'
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Format email tidak valid'
  return e
}

export function validateCategory(form: { name: string }): FieldErrors {
  const e: FieldErrors = {}
  if (!form.name.trim()) e.name = 'Nama kategori harus diisi'
  return e
}

export function validateItem(form: {
  name: string; categoryId: string; dailyRate: string
}): FieldErrors {
  const e: FieldErrors = {}
  if (!form.name.trim()) e.name = 'Nama barang harus diisi'
  if (!form.categoryId) e.categoryId = 'Kategori harus dipilih'
  if (!form.dailyRate || Number(form.dailyRate) <= 0) e.dailyRate = 'Tarif harian harus > 0'
  return e
}

export function validateRental(form: {
  customerId: string; startDate: string; endDate: string; items: any[]
}): FieldErrors {
  const e: FieldErrors = {}
  if (!form.customerId) e.customerId = 'Pelanggan harus dipilih'
  if (!form.startDate) e.startDate = 'Tanggal mulai harus diisi'
  if (!form.endDate) e.endDate = 'Tanggal selesai harus diisi'
  if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate)) {
    e.endDate = 'Tanggal selesai harus setelah tanggal mulai'
  }
  if (!form.items || form.items.length === 0) e.items = 'Minimal 1 barang harus dipilih'
  return e
}

export function validatePayment(form: {
  rentalOrderId: string; amount: string
}): FieldErrors {
  const e: FieldErrors = {}
  if (!form.rentalOrderId) e.rentalOrderId = 'Sewa harus dipilih'
  if (!form.amount || Number(form.amount) <= 0) e.amount = 'Jumlah pembayaran harus > 0'
  return e
}

export function validateReturn(form: {
  rentalOrderId: string; actualReturnDate: string
}): FieldErrors {
  const e: FieldErrors = {}
  if (!form.rentalOrderId) e.rentalOrderId = 'Sewa harus dipilih'
  if (!form.actualReturnDate) e.actualReturnDate = 'Tanggal kembali harus diisi'
  return e
}

export function validateMaintenance(form: {
  itemId: string; description: string; cost: string
}): FieldErrors {
  const e: FieldErrors = {}
  if (!form.itemId) e.itemId = 'Barang harus dipilih'
  if (!form.description.trim()) e.description = 'Deskripsi harus diisi'
  if (!form.cost || Number(form.cost) <= 0) e.cost = 'Biaya harus > 0'
  return e
}
