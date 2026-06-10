import { useNavigate } from 'react-router-dom'
import { Building2, CheckCircle, Menu, X, Star, Shield, Users, BarChart3, ArrowRight, Mail, MapPin, Phone, ClipboardList, Package, DollarSign, Quote, TrendingUp, Award, Clock, HeadphonesIcon, TabletSmartphone, ChevronRight, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { HeroSection } from '@/components/ui/feature-carousel'
import { FeatureSteps } from '@/components/ui/feature-steps'

const features = [
  { icon: ClipboardList, title: 'Manajemen Sewa', desc: 'Kelola transaksi sewa dari awal hingga selesai dengan sistem yang terintegrasi dan mudah digunakan.', color: 'from-[#A96F44] to-[#C49A78]' },
  { icon: Users, title: 'Data Pelanggan', desc: 'Simpan riwayat lengkap pelanggan, kontak, dan history sewa dalam satu database terpusat.', color: 'from-[#D6B477] to-[#C49A78]' },
  { icon: Package, title: 'Manajemen Barang', desc: 'Kelola inventaris barang, status ketersediaan, jadwal perawatan, dan riwayat penyewaan.', color: 'from-[#8C5A36] to-[#A96F44]' },
  { icon: DollarSign, title: 'Pembayaran Online', desc: 'Terima pembayaran via Tunai, Transfer, E-Wallet, Debit, dan Kredit dengan pencatatan otomatis.', color: 'from-[#D6B477] to-[#B89450]' },
  { icon: BarChart3, title: 'Laporan & Analitik', desc: 'Pantau pendapatan, barang populer, dan performa bisnis dengan dashboard interaktif.', color: 'from-[#A96F44] to-[#8C5A36]' },
  { icon: Shield, title: 'Aman & Terpercaya', desc: 'Sistem login aman dengan JWT, enkripsi data, dan role-based access control untuk tim Anda.', color: 'from-[#B89450] to-[#D6B477]' },
]

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6, ease: 'easeOut' },
}

const stagger = (i: number) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay: i * 0.08, ease: 'easeOut' },
})

export default function LandingPage() {
  const navigate = useNavigate()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenu(false)
  }

  const navLinkClass = (base: string) =>
    `${base} transition-colors ${scrolled ? 'text-[#7A6A5C] hover:text-[#3B2A1E]' : 'text-white/70 hover:text-white'}`

  return (
    <div className="min-h-screen bg-white">
      {/* ─── Navbar ─── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-[rgba(169,111,68,0.1)]' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-lg shadow-[#A96F44]/30 group-hover:shadow-[#A96F44]/40 transition-all group-hover:scale-105">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className={`text-lg font-bold tracking-tight transition-colors ${scrolled ? 'text-[#3B2A1E]' : 'text-white'}`}>Rental Manager</span>
            </button>
            <div className="hidden lg:flex items-center gap-8">
              {[['Fitur', 'features'], ['Cara Kerja', 'how-it-works'], ['Harga', 'pricing'], ['Testimoni', 'testimonials']].map(([label, id]) => (
                <button key={label} onClick={() => scrollTo(id)} className={`text-sm font-medium ${navLinkClass('')}`}>{label}</button>
              ))}
            </div>
            <div className="hidden lg:flex items-center gap-3">
              <button onClick={() => navigate('/login')} className={`px-4 py-2 text-sm font-semibold ${navLinkClass('')}`}>Masuk</button>
              <button onClick={() => navigate('/register')} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8C5A36] hover:to-[#B89450] transition-all shadow-lg shadow-[#A96F44]/25 hover:shadow-xl hover:shadow-[#A96F44]/35 hover:-translate-y-0.5">
                Coba Gratis
              </button>
            </div>
            <button onClick={() => setMobileMenu(true)} className={`lg:hidden p-2 rounded-xl transition-colors ${scrolled ? 'text-[#7A6A5C] hover:bg-[#F5E6D8]' : 'text-white hover:bg-white/10'}`}>
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-[#3B2A1E]/70 backdrop-blur-sm" onClick={() => setMobileMenu(false)} />
          <div className="fixed inset-y-0 right-0 w-72 bg-[#FFFBF0] shadow-2xl border-l border-[rgba(169,111,68,0.15)]">
            <div className="flex items-center justify-between px-5 py-5 border-b border-[rgba(169,111,68,0.1)]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-[#3B2A1E]">Rental Manager</span>
              </div>
              <button onClick={() => setMobileMenu(false)} className="p-1.5 rounded-lg hover:bg-[#F5E6D8] text-[#7A6A5C]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-4 py-6 space-y-1">
              {[['Fitur', 'features'], ['Cara Kerja', 'how-it-works'], ['Harga', 'pricing'], ['Testimoni', 'testimonials']].map(([label, id]) => (
                <button key={label} onClick={() => scrollTo(id)}
                  className="block w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-[#7A6A5C] hover:text-[#3B2A1E] hover:bg-[#F5E6D8] transition-colors">{label}</button>
              ))}
            </div>
            <div className="px-4 py-4 border-t border-[rgba(169,111,68,0.1)] space-y-3">
              <button onClick={() => navigate('/login')} className="w-full py-2.5 rounded-xl border border-[rgba(169,111,68,0.2)] text-sm font-semibold text-[#7A6A5C] hover:bg-[#F5E6D8]">Masuk</button>
              <button onClick={() => navigate('/register')} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold shadow-lg">Coba Gratis</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Hero ─── */}
      <HeroSection
        onGetStarted={() => navigate('/register')}
        onViewDemo={() => scrollTo('features')}
        title={
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-[#D6B477] text-xs font-medium shadow-sm">
              <Shield className="w-3.5 h-3.5" />
              Sistem Manajemen Rental Terpercaya #1 di Indonesia
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
              Kelola Bisnis Rental{' '}
              <span className="bg-gradient-to-r from-[#D6B477] via-[#F2ECB6] to-[#F2ECB6] bg-clip-text text-transparent">Lebih Mudah & Profesional</span>
            </h1>
          </div>
        }
        subtitle="Sistem manajemen rental terintegrasi untuk mobil, motor, alat proyek, dan elektronik. Catat transaksi, kelola inventaris, dan pantau keuangan dalam satu platform."
        images={[
          { src: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80', alt: 'Kunci mobil dan dokumen rental' },
          { src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&auto=format&fit=crop&q=80', alt: 'Dashboard analitik bisnis' },
          { src: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&auto=format&fit=crop&q=80', alt: 'Laporan keuangan bisnis' },
          { src: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&auto=format&fit=crop&q=80', alt: 'Tim bisnis profesional' },
          { src: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900&auto=format&fit=crop&q=80', alt: 'Ruang kerja modern' },
        ]}
      />

      {/* ─── Stats ─── */}
      <motion.section {...fadeUp} className="py-16 lg:py-20 -mt-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[
              { value: '500+', label: 'Bisnis Terdaftar', icon: Building2 },
              { value: '10rb+', label: 'Transaksi Sukses', icon: ClipboardList },
              { value: '50rb+', label: 'Barang Terkelola', icon: Package },
              { value: '4.9', label: 'Rating Pengguna', icon: Star },
            ].map((stat, i) => (
              <motion.div key={stat.label} {...stagger(i)}
                className="group relative rounded-2xl bg-white/80 backdrop-blur-sm border border-[rgba(169,111,68,0.15)] p-6 text-center overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-[#FDF6F0]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#A96F44]/10 to-[#D6B477]/10 border border-[rgba(169,111,68,0.15)] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                    <stat.icon className="w-5 h-5 text-[#A96F44]" />
                  </div>
                  <p className="text-3xl font-bold tracking-tight text-[#3B2A1E]">{stat.value}</p>
                  <p className="text-xs text-[#7A6A5C] font-medium mt-1">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ─── Features ─── */}
      <section id="features" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FDF6F0]/60 via-white to-white" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5E6D8] text-[#704728] text-xs font-semibold">Fitur Lengkap</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#3B2A1E] tracking-tight mt-6">Semua yang Anda Butuhkan</h2>
            <p className="text-sm text-[#7A6A5C] mt-3">Platform all-in-one untuk mengelola bisnis rental Anda dari hulu ke hilir.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div key={f.title} {...stagger(i)}
                className="group rounded-2xl bg-white/70 backdrop-blur-sm border border-[rgba(169,111,68,0.12)] p-6 transition-all duration-300 hover:border-[#A96F44]/30 hover:bg-white/90 hover:shadow-lg hover:shadow-[#A96F44]/5"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-semibold text-[#3B2A1E]">{f.title}</h3>
                <p className="text-sm text-[#7A6A5C] mt-2 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pantau Bisnis ─── */}
      <motion.section {...fadeUp} className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative">
              <div className="absolute -top-6 -left-6 w-48 h-48 bg-[#F5E6D8]/50 rounded-full blur-3xl" />
              <div className="absolute -bottom-6 -right-6 w-36 h-36 bg-[#F2ECB6]/50 rounded-full blur-3xl" />
              <div className="relative rounded-2xl border border-[rgba(169,111,68,0.15)] overflow-hidden bg-white shadow-xl shadow-[#A96F44]/5">
                <div className="flex items-center gap-1.5 px-4 py-3 bg-[#FDF6F0] border-b border-[rgba(169,111,68,0.1)]">
                  <div className="w-3 h-3 rounded-full bg-[#E07060]" />
                  <div className="w-3 h-3 rounded-full bg-[#D6A050]" />
                  <div className="w-3 h-3 rounded-full bg-[#8CB870]" />
                  <div className="ml-4 px-3 py-0.5 rounded-md bg-white border border-[rgba(169,111,68,0.12)] text-[10px] text-[#7A6A5C] font-medium">dashboard.rentalmanager.id</div>
                </div>
                <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&h=600&fit=crop&q=80" alt="Dashboard" className="w-full" />
              </div>
              <div className="absolute -bottom-4 -right-4 flex gap-3">
                <div className="px-4 py-2 rounded-xl bg-white/90 backdrop-blur-sm border border-[rgba(169,111,68,0.15)] shadow-lg">
                  <p className="text-xs font-bold text-[#3B2A1E]">Rp 50jt+</p>
                  <p className="text-[10px] text-[#7A6A5C]">Pendapatan</p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-white/90 backdrop-blur-sm border border-[rgba(169,111,68,0.15)] shadow-lg">
                  <p className="text-xs font-bold text-[#3B2A1E]">1.200+</p>
                  <p className="text-[10px] text-[#7A6A5C]">Transaksi</p>
                </div>
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5E6D8] text-[#704728] text-xs font-semibold">Dashboard Interaktif</span>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#3B2A1E] tracking-tight mt-6">Pantau Bisnis <span className="text-[#A96F44]">Real-time</span></h2>
              <p className="text-sm text-[#7A6A5C] mt-4 leading-relaxed">
                Dashboard visual yang menampilkan total pendapatan, barang populer, status penyewaan,
                dan grafik pendapatan bulanan. Semua data tersaji dalam satu tampilan.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[
                  { label: 'Grafik Pendapatan', desc: 'Bulanan interaktif', icon: TrendingUp },
                  { label: 'Barang Populer', desc: 'Progress bar visual', icon: Award },
                  { label: 'Status Barang', desc: 'Tersedia, disewa, perawatan', icon: Clock },
                  { label: 'Transaksi', desc: 'Terbaru dalam 1 tampilan', icon: ClipboardList },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl bg-[#FDF6F0]/70 border border-[rgba(169,111,68,0.12)] p-3 hover:bg-[#F5E6D8]/50 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <item.icon className="w-3.5 h-3.5 text-[#A96F44]" />
                      <p className="text-sm font-semibold text-[#3B2A1E]">{item.label}</p>
                    </div>
                    <p className="text-xs text-[#7A6A5C]">{item.desc}</p>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('/register')} className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8C5A36] hover:to-[#B89450] transition-all shadow-lg shadow-[#A96F44]/25 hover:shadow-xl hover:shadow-[#A96F44]/35 hover:-translate-y-0.5">
                Coba Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="bg-gradient-to-b from-[#FDF6F0]/40 to-white">
        <FeatureSteps
          features={[
            { step: 'Daftar Akun', title: 'Daftar Akun', content: 'Buat akun gratis dan atur profil bisnis rental Anda dalam hitungan menit.', image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop&q=80' },
            { step: 'Tambah Barang', title: 'Tambah Barang', content: 'Input data barang yang akan disewakan: mobil, motor, alat, atau elektronik lengkap dengan foto.', image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&h=600&fit=crop&q=80' },
            { step: 'Mulai Transaksi', title: 'Mulai Transaksi', content: 'Buat transaksi sewa, kelola pengembalian, dan catat pembayaran dengan sistem yang terintegrasi.', image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=600&fit=crop&q=80' },
            { step: 'Pantau Bisnis', title: 'Pantau Bisnis', content: 'Analisa laporan pendapatan, barang populer, dan performa bisnis secara real-time dari dashboard.', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80' },
          ]}
          title="Mulai Dalam 4 Langkah Mudah"
          subtitle="Tidak perlu install atau setup rumit. Langsung pakai setelah daftar."
          autoPlayInterval={4000}
        />
      </section>

      {/* ─── Laporan Keuangan ─── */}
      <motion.section {...fadeUp} className="py-24 bg-gradient-to-b from-[#FDF6F0]/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5E6D8] text-[#704728] text-xs font-semibold">Laporan Keuangan</span>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#3B2A1E] tracking-tight mt-6">Otomatis, Akurat, <span className="text-[#A96F44]">Siap Cetak</span></h2>
              <p className="text-sm text-[#7A6A5C] mt-4 leading-relaxed">
                Setiap transaksi tercatat otomatis. Pantau arus kas, pendapatan per periode,
                dan analisa keuntungan bisnis Anda dengan laporan yang siap cetak.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { label: 'Rekap Pendapatan', sub: 'Harian, bulanan, tahunan', value: 'Rp 245.800.000', change: '+12.5%' },
                  { label: 'Barang Terlaris', sub: 'Top 5 kategori', value: 'Mobil (45%)', change: '+8.3%' },
                  { label: 'Export Data', sub: 'Excel & PDF', value: '1 klik', change: '' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-xl bg-white/80 backdrop-blur-sm border border-[rgba(169,111,68,0.12)] p-4 hover:bg-white/90 transition-colors">
                    <div>
                      <p className="text-sm font-semibold text-[#3B2A1E]">{item.label}</p>
                      <p className="text-xs text-[#7A6A5C]">{item.sub}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#3B2A1E]">{item.value}</p>
                      {item.change && <p className="text-xs font-medium" style={{ color: '#8CB870' }}>{item.change}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -top-6 -right-6 w-56 h-56 bg-[#F2ECB6]/50 rounded-full blur-3xl" />
              <div className="relative rounded-2xl bg-gradient-to-br from-[#A96F44] to-[#704728] p-1 shadow-xl shadow-[#A96F44]/20">
                <div className="rounded-xl bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#7A6A5C] uppercase tracking-wider">Ringkasan Keuangan</p>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ color: '#609040', backgroundColor: '#F5FDF0' }}>Bulan ini</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#3B2A1E]">Rp 89.500.000</p>
                    <p className="text-xs text-[#7A6A5C]">Total Pendapatan</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg p-3" style={{ backgroundColor: '#FDF6F0' }}>
                      <p className="text-xs text-[#7A6A5C]">Pemasukan</p>
                      <p className="text-sm font-bold" style={{ color: '#609040' }}>Rp 45jt</p>
                    </div>
                    <div className="rounded-lg p-3" style={{ backgroundColor: '#FFF8F0' }}>
                      <p className="text-xs text-[#7A6A5C]">Pengeluaran</p>
                      <p className="text-sm font-bold" style={{ color: '#C46050' }}>Rp 12jt</p>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5E6D8] overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#A96F44] to-[#D6B477]" />
                  </div>
                  <p className="text-[10px] text-[#7A6A5C]">75% dari target bulanan</p>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-4 px-5 py-3 rounded-xl bg-white/90 backdrop-blur-sm border border-[rgba(169,111,68,0.15)] shadow-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#8CB870' }} />
                  <span className="text-xs font-medium text-[#7A6A5C]">Update otomatis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ─── Pricing ─── */}
      <section id="pricing" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FDF6F0]/30 via-white to-white" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5E6D8] text-[#704728] text-xs font-semibold">Harga</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#3B2A1E] tracking-tight mt-6">Pilih Paket Sesuai Kebutuhan</h2>
            <p className="text-sm text-[#7A6A5C] mt-3">Harga terjangkau untuk bisnis rental skala kecil hingga besar.</p>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { name: 'Starter', price: 'Gratis', period: '', desc: 'Coba semua fitur tanpa biaya', features: ['Hingga 20 barang', 'Hingga 50 transaksi', '1 admin + 1 operator', 'Laporan dasar', 'Support email'], featured: false, cta: 'Coba Gratis', badge: '' },
              { name: 'Pro', price: 'Rp 99rb', period: '/bulan', desc: 'Untuk bisnis yang sedang berkembang', features: ['Barang tidak terbatas', 'Transaksi tidak terbatas', '5 akun operator', 'Laporan lengkap + export', 'Support prioritas', 'Dashboard real-time'], featured: true, cta: 'Mulai Sekarang', badge: 'Terpopuler' },
              { name: 'Enterprise', price: 'Rp 299rb', period: '/bulan', desc: 'Untuk perusahaan skala besar', features: ['Semua fitur Pro', 'Akun tidak terbatas', 'API akses', 'Laporan kustom', 'Dedicated support', 'Onboarding gratis'], featured: false, cta: 'Hubungi Kami', badge: '' },
            ].map((plan, i) => (
              <motion.div key={plan.name} {...stagger(i)}
                className={`relative rounded-2xl p-8 ${plan.featured ? 'bg-gradient-to-b from-white to-[#FDF6F0] text-[#3B2A1E] ring-2 ring-[#A96F44] shadow-2xl shadow-[#A96F44]/20 scale-105' : 'bg-white/70 backdrop-blur-sm border border-[rgba(169,111,68,0.2)] text-[#7A6A5C]'}`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-[#A96F44]/30">
                    {plan.badge}
                  </div>
                )}
                <h3 className={`text-lg font-semibold ${plan.featured ? 'text-[#3B2A1E]' : 'text-[#3B2A1E]'}`}>{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className={`text-4xl font-bold tracking-tight ${plan.featured ? 'text-[#3B2A1E]' : 'text-[#3B2A1E]'}`}>{plan.price}</span>
                  {plan.period && <span className={`text-sm ${plan.featured ? 'text-[#7A6A5C]' : 'text-[#7A6A5C]'}`}>{plan.period}</span>}
                </div>
                <p className={`text-sm mt-2 ${plan.featured ? 'text-[#7A6A5C]' : 'text-[#7A6A5C]'}`}>{plan.desc}</p>
                <ul className="mt-8 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <CheckCircle className={`w-4 h-4 shrink-0 ${plan.featured ? 'text-[#A96F44]' : 'text-[#D6B477]'}`} />
                      <span className="text-[#7A6A5C]">{f}</span>
                    </li>
                  ))}
                </ul>
                <button onClick={() => navigate('/register')} className={`w-full mt-8 py-3 rounded-xl text-sm font-semibold transition-all ${plan.featured ? 'bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white shadow-lg shadow-[#A96F44]/30 hover:shadow-xl hover:shadow-[#A96F44]/40 hover:-translate-y-0.5' : 'bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white hover:from-[#8C5A36] hover:to-[#B89450] shadow-lg shadow-[#A96F44]/20 hover:-translate-y-0.5'}`}>
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section id="testimonials" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FDF6F0]/40 via-white to-[#FDF6F0]/40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5E6D8] text-[#704728] text-xs font-semibold">Testimoni</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#3B2A1E] tracking-tight mt-6">Apa Kata Pengguna Kami</h2>
            <p className="text-sm text-[#7A6A5C] mt-3">Ribuan pengusaha rental sudah merasakan manfaatnya.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Ahmad Fauzi',
                role: 'Pemilik Rental Mobil',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=face&q=80',
                quote: 'Sejak pake Rental Manager, proses sewa jadi lebih rapi dan ga ada lagi barang yang kelewat tracking-nya. Dashboardnya mempermudah pantauan bisnis setiap hari.',
                rating: 5,
              },
              {
                name: 'Siti Rahma',
                role: 'Owner Rental Alat Proyek',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=face&q=80',
                quote: 'Fitur laporan keuangannya sangat membantu. Saya bisa lihat profit bulanan dengan jelas dan membuat keputusan bisnis yang lebih baik.',
                rating: 5,
              },
              {
                name: 'Bambang Wijaya',
                role: 'Pengusaha Rental Motor',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=face&q=80',
                quote: 'Aplikasi ini bener-bener mempermudah operasional sehari-hari. Dari manajemen barang sampai pembayaran, semua jadi lebih terstruktur.',
                rating: 5,
              },
            ].map((t, i) => (
              <motion.div key={t.name} {...stagger(i)}
                className="group relative rounded-2xl bg-white/80 backdrop-blur-sm border border-[rgba(169,111,68,0.12)] p-6 transition-all duration-300 hover:border-[#A96F44]/30 hover:bg-white/90 hover:shadow-lg hover:shadow-[#A96F44]/5"
              >
                <Quote className="w-8 h-8 absolute top-5 right-5 opacity-20 text-[#A96F44]" />
                <div className="flex items-center gap-3 mb-4">
                  <img src={t.avatar} alt={t.name} className="w-11 h-11 rounded-full object-cover ring-2 ring-[#F5E6D8]" />
                  <div>
                    <p className="text-sm font-semibold text-[#3B2A1E]">{t.name}</p>
                    <p className="text-xs text-[#7A6A5C]">{t.role}</p>
                  </div>
                </div>
                <p className="text-sm text-[#7A6A5C] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-0.5 mt-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#D6A050] text-[#D6A050]" />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
          <motion.div {...fadeUp} className="flex items-center justify-center gap-8 mt-12 pt-8 border-t border-[rgba(169,111,68,0.1)]">
            {['Google', 'Trustpilot', 'Tokopedia'].map((logo) => (
              <span key={logo} className="text-xs text-[#C49A78] font-semibold tracking-widest uppercase">{logo}</span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <motion.section {...fadeUp} className="relative py-24 lg:py-32 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#A96F44]/5 rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(169,111,68,0.2)] to-transparent" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div {...fadeUp} transition={{ delay: 0.1 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5E6D8] text-[#704728] text-xs font-medium mb-6">
              Mulai Sekarang
            </div>
          </motion.div>
          <motion.h2 {...fadeUp} transition={{ delay: 0.2 }}
            className="text-3xl lg:text-5xl font-bold text-[#3B2A1E] tracking-tight leading-tight">
            Siap Mengelola Bisnis Rental{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A96F44] to-[#D6B477]">Lebih Baik?</span>
          </motion.h2>
          <motion.p {...fadeUp} transition={{ delay: 0.3 }}
            className="text-base text-[#7A6A5C] mt-4 max-w-xl mx-auto">
            Bergabung dengan ribuan pengusaha rental lainnya. Gratis 14 hari, tanpa kewajiban.
          </motion.p>
          <motion.div {...fadeUp} transition={{ delay: 0.4 }}
            className="flex flex-wrap justify-center gap-4 mt-8">
            <button onClick={() => navigate('/register')} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8C5A36] hover:to-[#B89450] transition-all shadow-xl shadow-[#A96F44]/25 hover:shadow-2xl hover:shadow-[#A96F44]/35 hover:-translate-y-0.5">
              Mulai Gratis <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => scrollTo('features')} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/60 backdrop-blur-sm border border-[rgba(169,111,68,0.2)] text-[#3B2A1E] text-sm font-semibold hover:bg-white/80 transition-all hover:-translate-y-0.5">
              Pelajari Lebih Lanjut
            </button>
          </motion.div>
        </div>
      </motion.section>

      {/* ─── Footer ─── */}
      <footer className="bg-[#3B2A1E] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#A96F44]/10 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-16 border-b border-white/5">
            <div className="max-w-xl">
              <h3 className="text-lg font-semibold text-white">Dapatkan Update Terbaru</h3>
              <p className="text-sm text-white/40 mt-2">Tips bisnis rental dan fitur terbaru langsung ke email Anda.</p>
              <div className="flex gap-3 mt-4">
                <input type="email" placeholder="email@anda.com" className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 outline-none focus:border-[#D6B477]/50 transition-colors" />
                <button className="px-5 py-2.5 rounded-xl bg-[#A96F44] text-white text-sm font-semibold hover:bg-[#8C5A36] transition-colors shrink-0 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#A96F44]/30">Langganan</button>
              </div>
            </div>
          </div>
          <div className="py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A96F44] to-[#D6B477] flex items-center justify-center shadow-lg shadow-[#A96F44]/20">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-base">Rental Manager</span>
              </div>
              <p className="text-sm text-white/40 leading-relaxed">Sistem manajemen rental terintegrasi untuk bisnis penyewaan mobil, motor, alat, dan elektronik.</p>
              <div className="flex items-center gap-3 mt-6">
                {[Mail, Phone, MapPin].map((Icon, i) => (
                  <div key={i} className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#A96F44]/20 transition-colors cursor-default">
                    <Icon className="w-4 h-4 text-white/60" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-widest mb-5">Produk</h4>
              <ul className="space-y-3">
                <li><button onClick={() => scrollTo('features')} className="text-sm text-white/50 hover:text-white transition-colors">Fitur</button></li>
                <li><button onClick={() => scrollTo('how-it-works')} className="text-sm text-white/50 hover:text-white transition-colors">Cara Kerja</button></li>
                <li><button onClick={() => scrollTo('pricing')} className="text-sm text-white/50 hover:text-white transition-colors">Harga</button></li>
                <li><button onClick={() => scrollTo('testimonials')} className="text-sm text-white/50 hover:text-white transition-colors">Testimoni</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-widest mb-5">Perusahaan</h4>
              <ul className="space-y-3">
                {['Tentang', 'Karir', 'Kebijakan Privasi', 'Syarat & Ketentuan'].map((item) => (
                  <li key={item} className="text-sm text-white/50 hover:text-white transition-colors cursor-default">{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-widest mb-5">Kontak</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-sm text-white/50"><Mail className="w-4 h-4 text-[#D6B477] shrink-0" /> hello@rentalmanager.id</li>
                <li className="flex items-center gap-3 text-sm text-white/50"><Phone className="w-4 h-4 text-[#D6B477] shrink-0" /> +62 812 3456 7890</li>
                <li className="flex items-center gap-3 text-sm text-white/50"><MapPin className="w-4 h-4 text-[#D6B477] shrink-0" /> Jakarta, Indonesia</li>
              </ul>
            </div>
          </div>
          <div className="py-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/30">&copy; 2026 Rental Manager. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <span className="text-xs text-white/30 hover:text-white/50 transition-colors cursor-default">Instagram</span>
              <span className="text-xs text-white/30 hover:text-white/50 transition-colors cursor-default">Facebook</span>
              <span className="text-xs text-white/30 hover:text-white/50 transition-colors cursor-default">YouTube</span>
              <span className="text-xs text-white/30 hover:text-white/50 transition-colors cursor-default">TikTok</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
