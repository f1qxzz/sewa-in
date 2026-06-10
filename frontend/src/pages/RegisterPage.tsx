import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Mail, Lock, User, Eye, EyeOff, Monitor, Truck, Wrench, Smartphone, CheckCircle2, UserPlus, ArrowRight } from 'lucide-react'
import { api } from '../lib/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok')
      return
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter')
      return
    }

    setLoading(true)
    try {
      await api.register({ name, email, password })
      navigate('/login')
    } catch (err: any) {
      setError(err.message || 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: Monitor, label: 'Mobil', desc: 'Sewa kendaraan operasional' },
    { icon: Truck, label: 'Motor', desc: 'Transportasi harian' },
    { icon: Wrench, label: 'Alat', desc: 'Peralatan proyek' },
    { icon: Smartphone, label: 'Elektronik', desc: 'Gadget & perangkat' },
  ]

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-[#F8F3E8] via-[#FFFBF0] to-[#FDF6F0]">
      <div className="noise" />

      <div className="hidden lg:flex lg:w-[55%] relative items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2A1F18] via-[#3B2A1E] to-[#4A3528]" />
        <div className="absolute inset-0 opacity-[0.12]">
          <div className="absolute -top-20 -left-20 w-[500px] h-[500px] bg-[#F2ECB6] rounded-full blur-[120px]" />
          <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-[#D6B477] rounded-full blur-[100px]" />
          <div className="absolute bottom-10 left-1/3 w-[300px] h-[300px] bg-[#A96F44] rounded-full blur-[80px]" />
        </div>
        <div className="relative z-10 w-full max-w-lg mx-auto px-4">
          <div className="animate-fade-in">
            <div className="w-20 h-20 mb-8 rounded-2xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] shadow-2xl shadow-[#A96F44]/30 flex items-center justify-center">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">Rental Manager</h1>
            <p className="text-lg text-white/60 max-w-md leading-relaxed">
              Sistem manajemen rental terintegrasi untuk bisnis penyewaan mobil, motor, alat, dan elektronik.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 animate-fade-in animate-fade-in-delay-2">
            {features.map((f) => (
              <div
                key={f.label}
                className="glass-dark rounded-xl p-4 card-hover group cursor-default"
              >
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-3 group-hover:bg-gradient-to-br group-hover:from-[#A96F44] group-hover:to-[#D6B477] transition-all duration-300">
                  <f.icon className="w-5 h-5 text-white/80 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-white font-semibold text-sm">{f.label}</h3>
                <p className="text-white/40 text-xs mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex items-center gap-3 text-white/30 text-sm animate-fade-in animate-fade-in-delay-3">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#3B2A1E] bg-white/10 flex items-center justify-center">
                  <span className="text-xs text-white/50 font-medium">{i}</span>
                </div>
              ))}
            </div>
            <span>Bergabung dengan 500+ penyewa aktif</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 relative">
        <div className="absolute top-8 right-8 hidden lg:block">
          <div className="w-48 h-48 bg-[#F2ECB6]/20 rounded-full blur-[80px]" />
        </div>
        <div className="w-full max-w-sm animate-fade-in">
          <div className="lg:hidden text-center mb-10">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] shadow-xl shadow-[#A96F44]/20 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-[#3B2A1E] tracking-tight">Rental Manager</h1>
            <p className="text-sm text-[#7A6A5C] mt-1">Sistem Manajemen Rental</p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#3B2A1E] tracking-tight">Buat Akun</h2>
            <p className="text-[#7A6A5C] mt-2 text-sm">Daftar untuk memulai penyewaan</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-[#F5E6D8]/70 border border-[rgba(169,111,68,0.3)] animate-fade-in">
              <p className="text-sm font-medium text-[#704728]">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="animate-fade-in animate-fade-in-delay-1">
              <label className="block text-sm font-medium text-[#3B2A1E] mb-1.5">Nama Lengkap</label>
              <div className="relative group">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] group-focus-within:text-[#A96F44] transition-colors" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-[rgba(169,111,68,0.2)] bg-white/80 text-[#3B2A1E] text-sm focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] focus:bg-white transition-all placeholder:text-[#7A6A5C]/60"
                  placeholder="Nama Anda"
                />
              </div>
            </div>

            <div className="animate-fade-in animate-fade-in-delay-1">
              <label className="block text-sm font-medium text-[#3B2A1E] mb-1.5">Email</label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] group-focus-within:text-[#A96F44] transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-[rgba(169,111,68,0.2)] bg-white/80 text-[#3B2A1E] text-sm focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] focus:bg-white transition-all placeholder:text-[#7A6A5C]/60"
                  placeholder="email@contoh.com"
                />
              </div>
            </div>

            <div className="animate-fade-in animate-fade-in-delay-2">
              <label className="block text-sm font-medium text-[#3B2A1E] mb-1.5">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] group-focus-within:text-[#A96F44] transition-colors" />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-[rgba(169,111,68,0.2)] bg-white/80 text-[#3B2A1E] text-sm focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] focus:bg-white transition-all placeholder:text-[#7A6A5C]/60"
                  placeholder="Minimal 6 karakter"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A6A5C] hover:text-[#3B2A1E] transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="animate-fade-in animate-fade-in-delay-2">
              <label className="block text-sm font-medium text-[#3B2A1E] mb-1.5">Konfirmasi Password</label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6A5C] group-focus-within:text-[#A96F44] transition-colors" />
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-[rgba(169,111,68,0.2)] bg-white/80 text-[#3B2A1E] text-sm focus:outline-none focus:ring-2 focus:ring-[#A96F44]/20 focus:border-[#A96F44] focus:bg-white transition-all placeholder:text-[#7A6A5C]/60"
                  placeholder="Ulangi password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A6A5C] hover:text-[#3B2A1E] transition-colors"
                >
                  {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="animate-fade-in animate-fade-in-delay-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8C5A36] hover:to-[#B89450] disabled:opacity-50 transition-all shadow-lg shadow-[#A96F44]/20 hover:shadow-xl hover:shadow-[#A96F44]/30 active:scale-[0.98] flex items-center justify-center gap-2 group"
              >
                {loading ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Daftar
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center animate-fade-in animate-fade-in-delay-4">
            <p className="text-sm text-[#7A6A5C]">
              Sudah punya akun?{' '}
              <Link to="/login" className="font-semibold text-[#A96F44] hover:text-[#8C5A36] transition-colors">
                Masuk
              </Link>
            </p>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-[#F5E6D8]/40 border border-[rgba(169,111,68,0.2)] animate-fade-in animate-fade-in-delay-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C5A36]" />
              <p className="text-xs font-semibold text-[#704728]">Mengapa Mendaftar?</p>
            </div>
            <p className="text-xs text-[#8C5A36]/80 leading-relaxed">
              Kelola penyewaan dengan mudah, lacak inventaris, dan terima pembayaran dalam satu platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}