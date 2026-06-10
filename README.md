# SewaIN — Aplikasi Manajemen Rental

Sistem manajemen rental barang berbasis web untuk bisnis rental di Indonesia. Kelola pelanggan, barang inventaris, transaksi sewa, pengembalian, pembayaran, dan perawatan dalam satu dashboard.

![Stack](https://img.shields.io/badge/stack-Vite%20%7C%20React%20%7C%20Express%20%7C%20Prisma%20%7C%20SQLite-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4)

## Fitur

- **Auth** — Login/register dengan role ADMIN dan OPERATOR
- **Dashboard** — Ringkasan bisnis: total barang, pelanggan, sewa aktif, pendapatan
- **Pelanggan** — CRUD data pelanggan dengan detail riwayat sewa
- **Barang** — CRUD inventaris dengan status (AVAILABLE, RENTED, MAINTENANCE, RETIRED)
- **Kategori** — Kategorisasi barang
- **Penyewaan** — Buat sewa baru dengan DP + diskon, batalkan sewa
- **Pengembalian** — Proses pengembalian dengan perhitungan denda keterlambatan otomatis
- **Pembayaran** — Catat pembayaran, total otomatis dari semua transaksi
- **Perawatan** — Jadwalkan dan catat perawatan barang

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | Vite 8, React 19, TypeScript 6, Tailwind CSS v4 |
| Backend | Express, Prisma 7.x, SQLite (libSQL) |
| Auth | JWT via `jose`, localStorage |
| UI | lucide-react, framer-motion, glassmorphism design |

## Prasyarat

- Node.js >= 18
- npm

## Instalasi & Menjalankan

```bash
# Clone repositori
git clone <repo-url>
cd tenant-manager

# Backend
cd backend
npm install
npx prisma generate
npx prisma db push
npx tsx src/seed.ts
npx tsx src/index.ts
# Berjalan di http://localhost:3001

# Frontend (terminal terpisah)
cd frontend
npm install
npx vite --host
# Berjalan di http://localhost:5173
```

## Akun Login

| Email | Password | Role |
|-------|----------|------|
| admin@rental.com | admin123 | ADMIN |
| operator@rental.com | admin123 | OPERATOR |

## Struktur Proyek

```
tenant-manager/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Skema database
│   │   └── seed.ts             # Data awal
│   └── src/
│       ├── index.ts            # Entry point Express
│       ├── lib/
│       │   └── db.ts           # Koneksi Prisma
│       ├── middleware/
│       │   └── auth.ts         # Middleware JWT
│       └── routes/
│           ├── auth.ts         # Login/register
│           ├── customers.ts    # CRUD pelanggan
│           ├── categories.ts   # CRUD kategori
│           ├── items.ts        # CRUD barang
│           ├── rentals.ts      # Sewa + batalkan + selesaikan
│           ├── returns.ts      # Pengembalian
│           ├── payments.ts     # Pembayaran
│           ├── maintenance.ts  # Perawatan
│           └── dashboard.ts    # Statistik dashboard
├── frontend/
│   └── src/
│       ├── components/         # Komponen bersama (Modal, Field, StatusBadge, dll)
│       ├── lib/
│       │   ├── api.ts          # HTTP client
│       │   ├── validation.ts   # Validasi form
│       │   └── utils.ts        # Helper (formatCurrency, formatDate)
│       └── pages/              # Halaman aplikasi
└── docs/
    └── DESIGN-SYSTEM.md        # Dokumentasi desain
```

## Alur Bisnis

1. **Sewa Baru** → Pilih pelanggan, pilih barang, tentukan tanggal, input DP dan diskon → Barang otomatis status RENTED
2. **Pengembalian** → Pilih sewa aktif, tentukan tanggal kembali → Hitung denda otomatis → Barang kembali AVAILABLE, sewa jadi COMPLETED
3. **Pembayaran** → Catat pembayaran dari pelanggan (DP otomatis tercatat saat buat sewa)
4. **Perawatan** → Catat perawatan barang untuk tracking kondisi inventaris

## Lisensi

MIT
