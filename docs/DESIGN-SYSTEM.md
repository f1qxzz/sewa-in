# Rental Manager — Design System & Logic Flow

## 1. Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#A96F44` | Buttons, active states, links |
| `--color-secondary` | `#F2ECB6` | Highlights, subtle bg |
| `--color-accent` | `#D6B477` | Gold accents, decorative |
| `--color-bg` | `#F8F3E8` | Warm body background |
| `--color-surface` | `rgba(255,252,242,0.85)` | Glass cards, modals |
| `--color-text` | `#3B2A1E` | Headings, body text |
| `--color-muted` | `#7A6A5C` | Secondary text |
| `--color-border` | `rgba(169,111,68,0.25)` | Borders, dividers |

### Warm Gradient
```
body: linear-gradient(135deg, #F8F3E8 0%, #FFFBF0 50%, #FDF6F0 100%)
```

## 2. Cold → Warm Mapping

| Cold | Warm | Usage |
|------|------|-------|
| `indigo-500` | `#A96F44` (caramel) | Primary actions |
| `indigo-600` | `#8C5A36` (dark caramel) | Hover states |
| `violet-500` | `#D6B477` (gold) | Accent, highlights |
| `indigo-50` | `#FDF6F0` | Light bg |
| `indigo-100` | `#F5E6D8` | Badge bg |
| `sky-*` | warm cream tones | Alternative bg |
| `amber-400` | `#D6A050` (warm gold) | Star ratings |
| `emerald-500` | `#8CB870` (warm green) | Success |
| `rose-500` | warm coral | Destructive |

## 3. Component Tree

```
<App>
  Routes:
    / → LandingPage (public)
    /login → LoginPage (public)
    /register → RegisterPage (public)
    /dashboard → DashboardLayout (protected)
      ├── Sidebar (warm dark brown)
      ├── TopBar (glass)
      └── Content Page (one of 9)

LandingPage Sections (order):
  Navbar → Hero + 3D Carousel → Stats → Features Grid
  → Pantau Bisnis → How It Works → Laporan Keuangan
  → Pricing → Testimonials → CTA → Footer
```

## 4a. User Flow (Navigation)

```
[Landing Page]                         ← / (public)
    │
    ├──→ [Register] ──→ [Login] ──→ [Dashboard]    ← /login, /register (public)
    │                                      │
    │                           ┌──────────┼──────────┐
    │                           ▼          ▼          ▼
    │                      [Customers]  [Items]  [Categories]
    │                           │          │
    │                           ▼          ▼
    │                      [Rentals] ←── Create Rental
    │                           │
    │                           ▼
    │                      [Returns] ←── Process Return
    │                           │
    │                           ▼
    │                      [Payments]
    │                           │
    │                           ▼
    │                   [Maintenance]
    │                           │
    │                           ▼
    │                    [Dashboard] ←── Reports & Stats
```

## 4b. Rental Lifecycle (State Machine)

```
                    ┌─────────────┐
                    │  PENDING    │  ← Created, not yet active
                    └──────┬──────┘
                           │ Cancel → CANCELLED
                           │ Activate (auto on create)
                           ▼
                    ┌─────────────┐
                    │  ACTIVE     │  ← Items marked RENTED
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        [Complete]   [Process     [Cancel]
        (manual)     Return]
              │            │            │
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │COMPLETED │ │COMPLETED │ │CANCELLED │
        └──────────┘ └──────────┘ └──────────┘
        Items →       Items →       Items →
        AVAILABLE     AVAILABLE     AVAILABLE
        Auto-create   + damageFee   (no return
        Return rec    + condition    record)
```

## 4c. Item Status Machine

```
┌───────────┐
│ AVAILABLE │ ← Default. Dapat disewakan.
└─────┬─────┘
      │ Create Rental → items terkunci
      ▼
┌───────────┐
│  RENTED   │ ← Tidak bisa disewa oleh orang lain.
└─────┬─────┘
      │ Return/Complete/Cancel → dilepas
      ▼
┌───────────┐
│ AVAILABLE │ ← Kembali ke pool.
└───────────┘

MAINTENANCE: status manual (belum diimplementasi di API).
```

## 4d. Business Rules & Calculations

### Late Fee
```
lateDays = max(0, floor((actualReturnDate - endDate) / 1 day))
lateFee  = lateDays × jumlah(item.dailyRate)  ← dari semua item di sewa tsb
```
- Dihitung saat return (`/rentals/:id/complete` dan `/returns` POST)
- Tercatat di Return record — TIDAK otomatis nambah ke pembayaran
- Operator harus buat Payment manual untuk late fee

### Total Sewa
```
totalAmount = SUM(item.dailyRate × quantity) - discount
```
- `dailyRate` di-snapshot saat rental dibuat (copied from Item)
- Discount flat (nominal), bukan persentase

### Nomor Order
```
RN-YYYYMMDD-NNN
Contoh: RN-20260610-001
```
- Incremental per hari (reset tiap hari)
- Dibuat server-side di POST /rentals

### Down Payment / DP
```
Sisa tagihan = totalAmount - downPayment - sum(semua payment.amount)
```
- DP dicatat di RentalOrder (field sendiri)
- Pembayaran tambahan lewat Payments page

## 4e. Side Effects Matrix

| Aksi | Efek Samping |
|------|-------------|
| **Create Rental** | 1. Generate `RN-YYYYMMDD-NNN`<br>2. Status → `ACTIVE`<br>3. Semua item → `RENTED`<br>4. Hitung total dari dailyRates × quantity |
| **Cancel Rental** | 1. Status → `CANCELLED`<br>2. Semua item → `AVAILABLE`<br>3. Hanya jika status `PENDING` atau `ACTIVE` |
| **Complete Rental** | 1. Status → `COMPLETED`<br>2. Auto-buat Return dgn `actualReturnDate = now()`<br>3. Hitung `lateDays` & `lateFee`<br>4. Semua item → `AVAILABLE`<br>5. Hanya jika status `ACTIVE` |
| **Process Return** | 1. Status → `COMPLETED`<br>2. Buat Return dgn custom `actualReturnDate`<br>3. Hitung `lateDays`, `lateFee`, `damageFee`<br>4. Semua item → `AVAILABLE`<br>5. Ditolak jika Return sudah ada untuk rental tsb |
| **Create Payment** | 1. Catat payment dgn method & amount<br>2. Tidak ada perubahan status rental<br>3. Tidak ada auto-hitungan sisa |
| **Delete Payment** | 1. Hapus record payment<br>2. Tidak ada reversal efek samping lain |
| **Create Maintenance** | 1. Catat maintenance dgn type & cost<br>2. TIDAK mengubah status item<br>3. Murni catatan/log |
| **Delete Customer** | Cascade: hapus semua rental, return, payment terkait |
| **Delete Category** | Cascade: hapus semua item di kategori tsb |

## 4f. Entity Relationships (ER)

```
User ──┬── RentalOrder ──┬── RentalItem ── Item ──┬── Category
       │                 │                         │
       │                 ├── Payment               │
       │                 │                         └── Maintenance
       │                 └── Return
       │
Customer ──┬── RentalOrder
```

### Constraints Penting
- `Return.rentalOrderId` UNIQUE — satu return per rental
- `RentalItem` = join table dgn snapshot `dailyRate` + `quantity` + `subtotal`
- `Item.status` di-denormalize (AVAILABLE/RENTED)
- `Item.categoryId` wajib diisi

## 4g. Route Inventory

| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | /api/auth/login | No | Login, dapet JWT |
| POST | /api/auth/register | No | Register user baru |
| GET | /api/customers | Yes | List/cari customer |
| POST | /api/customers | Yes | Buat customer |
| GET | /api/customers/:id | Yes | Detail customer |
| PATCH | /api/customers/:id | Yes | Update customer |
| DELETE | /api/customers/:id | Yes | Hapus customer |
| GET | /api/categories | Yes | List/cari kategori |
| POST | /api/categories | Yes | Buat kategori |
| PATCH | /api/categories/:id | Yes | Update kategori |
| DELETE | /api/categories/:id | Yes | Hapus kategori |
| GET | /api/items | Yes | List/cari item |
| POST | /api/items | Yes | Buat item |
| GET | /api/items/:id | Yes | Detail item |
| PATCH | /api/items/:id | Yes | Update item |
| DELETE | /api/items/:id | Yes | Hapus item |
| GET | /api/rentals | Yes | List/cari rental |
| GET | /api/rentals/active | Yes | List rental aktif (buat form payment) |
| GET | /api/rentals/:id | Yes | Detail rental |
| POST | /api/rentals | Yes | Buat rental (dgn items) |
| PATCH | /api/rentals/:id/cancel | Yes | Batalkan rental |
| PATCH | /api/rentals/:id/complete | Yes | Selesaikan rental |
| GET | /api/returns | Yes | List/cari return |
| GET | /api/returns/:id | Yes | Detail return |
| POST | /api/returns | Yes | Proses return |
| GET | /api/payments | Yes | List/cari payment |
| POST | /api/payments | Yes | Buat payment |
| DELETE | /api/payments/:id | Yes | Hapus payment |
| GET | /api/maintenance | Yes | List/cari maintenance |
| POST | /api/maintenance | Yes | Buat maintenance |
| PATCH | /api/maintenance/:id | Yes | Update maintenance |
| DELETE | /api/maintenance/:id | Yes | Hapus maintenance |
| GET | /api/dashboard/stats | Yes | Statistik dashboard |

## 5. Data Flow

```
Frontend (Vite + React)
    │  Fetch API via /api/*
    ▼
Backend (Express + Prisma)
    │  Routes: auth, customers, categories, items,
    │          rentals, returns, payments, maintenance, dashboard
    ▼
Prisma ORM ↔ SQLite (dev.db)

Auth: JWT (jose) → localStorage → Bearer header → middleware verify
```

## 6. Compact Prompt for UI/UX Redesign

```
WARNA: warm caramel (#A96F44) + cream (#F2ECB6) + gold (#D6B477) + brown text (#3B2A1E)
NO COOL COLORS — ganti semua indigo/violet/sky/amber/emerald/rose/blue ke warm palette
BUTTON: bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white hover:from-[#8C5A36] hover:to-[#B89450]
GLASS: bg-white/70 backdrop-blur border-[rgba(169,111,68,0.12)] rounded-2xl
HEADING: text-gradient (gradient from #A96F44 to #D6B477) atau text-[#3B2A1E]
BODY: gradient 135deg #F8F3E8 → #FFFBF0 → #FDF6F0
SIDEBAR: bg-[#3B2A1E] dengan accent bar gold
STATUS: bg-[#FDF6F0] text-[#704728] dot bg-[#A96F44]; DAMAGED bg-[#FEF2F2] text-[#C46050]
ERROR: bg-[#FEF2F2] text-[#C46050] border-[#E07060]/30
INPUT: glass text-[#3B2A1E] placeholder-[#7A6A5C] focus:ring-[#A96F44]/30
AKSEN: text-[#7A6A5C] untuk muted, hover borders warm transparan
ANIMASI: framer-motion fade-up on scroll (initial opacity:0 y:30, whileInView y:0)
```

## 7. Key Principles

- **No cool colors** — all indigo/violet/sky/amber/emerald/rose → warm caramel/cream/gold
- **Glassmorphism** — `.glass` class for cards, modals, topbar
- **Warm gradient buttons** — `from-[#A96F44] to-[#D6B477]`
- **Dark footer** — `bg-[#3B2A1E]` with warm accent
- **Smooth scroll** — `html { scroll-behavior: smooth; }`
- **Fade-in animations** — `.animate-fade-in` with staggered delays
- **framer-motion** — scroll-triggered entrance animations on landing
