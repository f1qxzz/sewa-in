# Rental Management System — Summary

## Goal
Aplikasi manajemen rental untuk bisnis Indonesia — kelola pelanggan, barang, sewa, pengembalian, pembayaran, perawatan.

## Stack
- Vite + React 19, Express + Prisma 7.x, SQLite
- TypeScript 6.0, Tailwind CSS v4, lucide-react
- JWT auth via `jose`, warm caramel/cream color scheme

## Selesai
### Fitur
- 9 model Prisma (User, Customer, Category, Item, RentalOrder, RentalItem, Return, Payment, Maintenance)
- Backend: 9 route modules (Auth, Customers, Categories, Items, Rentals, Returns, Payments, Maintenance, Dashboard)
- Frontend: 11 halaman (Dashboard, Landing, Login, Register, Customers, Categories, Items, Rentals, Returns, Payments, Maintenance)
- Modal CRUD dengan Field validation + shimmer skeleton + error/empty states
- Auth JWT (admin@rental.com / admin123, operator@rental.com / admin123)

### Perbaikan Bug
- `totalAmount` hitung hari (*days), bukan *1
- `paidAmount` di semua response rental (GET list, GET detail, POST create)
- Late fee pakai `dailyRate * quantity` (bukan hanya dailyRate)
- DP saat sewa baru creates Payment DOWN_PAYMENT
- Discount field di form sewa baru
- Revenue dashboard exclude cancelled rentals
- Dashboard chart revenue (backend return `revenue`, bukan `total`)
- Dashboard popular items (pakai `totalRented`)
- Item edit/delete guard saat RENTED
- Return guard (cek existing return sebelum create)
- POST /payments validasi rental exists + ACTIVE
- PENDING → ACTIVE default status
- RETIRED di dropdown status ItemsPage
- ItemsPage openEdit isi year/serialNumber/description
- Complete button dihapus dari detail modal
- Timezone UTC di dashboard
- Tombol CRUD standarisasi (h-11, warna, hover, active, inline-flex, spinner)
- 5 alert() → setError() di UI
- adding/deleting state di CustomersPage + ItemsPage

## Status
- **0 error TypeScript** (frontend + backend)
- **Build sukses** (Vite build)
- **Flow test sukses** (API endpoints manual)

## Menjalankan
```bash
cd backend && npx tsx src/index.ts    # port 3001
cd frontend && npx vite --host        # port 5173
```
