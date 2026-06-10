import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

export function formatDate(date: string | Date): string {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateFull(date: string | Date): string {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function daysBetween(start: string | Date, end: string | Date): number {
  return Math.max(1, Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 3600 * 24)))
}

export const statusConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  AVAILABLE:    { label: 'Tersedia',   bg: 'bg-[#FDF6F0]', text: 'text-[#704728]',  dot: 'bg-[#A96F44]' },
  RENTED:       { label: 'Disewa',    bg: 'bg-[#FFFBF0]', text: 'text-[#9A7830]',  dot: 'bg-[#D6B477]' },
  MAINTENANCE:  { label: 'Perawatan', bg: 'bg-[#FFF8F0]', text: 'text-[#A07020]',  dot: 'bg-[#C48A30]' },
  RETIRED:      { label: 'Pensiun',   bg: 'bg-[#F8F3E8]', text: 'text-[#7A6A5C]',  dot: 'bg-[#7A6A5C]' },
  ACTIVE:       { label: 'Aktif',     bg: 'bg-[#FDF6F0]', text: 'text-[#704728]',  dot: 'bg-[#A96F44]' },
  PENDING:      { label: 'Menunggu',  bg: 'bg-[#FFF8F0]', text: 'text-[#A07020]',  dot: 'bg-[#C48A30]' },
  COMPLETED:    { label: 'Selesai',   bg: 'bg-[#F5FDF0]', text: 'text-[#609040]',  dot: 'bg-[#8CB870]' },
  CANCELLED:    { label: 'Batal',     bg: 'bg-[#FEF2F2]', text: 'text-[#C46050]',  dot: 'bg-[#E07060]' },
  IN_PROGRESS:  { label: 'Proses',    bg: 'bg-[#FFF8F0]', text: 'text-[#A07020]',  dot: 'bg-[#C48A30]' },
  SCHEDULED:    { label: 'Terjadwal', bg: 'bg-[#FDF6F0]', text: 'text-[#704728]',  dot: 'bg-[#D6B477]' },
  GOOD:         { label: 'Baik',      bg: 'bg-[#FDF6F0]', text: 'text-[#704728]',  dot: 'bg-[#A96F44]' },
  DAMAGED:      { label: 'Rusak',     bg: 'bg-[#FEF2F2]', text: 'text-[#C46050]',  dot: 'bg-[#E07060]' },
}

export function getStatusLabel(status: string): string {
  return statusConfig[status]?.label || status
}

export function getStatusColor(status: string): string {
  return statusConfig[status]?.text || 'text-[#3B2A1E]'
}

export function getStatusBg(status: string): string {
  return statusConfig[status]?.bg || 'bg-[#F8F3E8]'
}

export function getPaymentMethodLabel(method: string): string {
  const map: Record<string, string> = { CASH: 'Tunai', TRANSFER: 'Transfer', E_WALLET: 'E-Wallet', DEBIT: 'Debit', KREDIT: 'Kredit' }
  return map[method] || method
}
