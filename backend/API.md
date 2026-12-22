# Dokumentasi API

API ini memakai Next.js Route Handlers. Deskripsi OpenAPI ada di `src/lib/openapi.ts`, tersedia sebagai JSON di `/api/openapi.json`, dan ditampilkan sebagai dokumentasi interaktif oleh Scalar di `/docs`.

## Membuka dokumentasi interaktif

1. Siapkan MySQL dan file environment backend sesuai petunjuk di `../README.md`.
2. Jalankan backend dari direktori `backend/`:

   ```bash
   npm install
   npm run db:migrate
   npm run dev
   ```

3. Buka [http://localhost:3001/docs](http://localhost:3001/docs). Untuk melihat OpenAPI mentah atau mengimpornya ke alat API lain, buka [http://localhost:3001/api/openapi.json](http://localhost:3001/api/openapi.json).
4. Pilih endpoint, baca deskripsi, role yang boleh memakai endpoint, parameter, skema body, dan contoh response. Tekan **Try it** untuk mengirim request dari halaman yang sama.

Scalar adalah library dokumentasi interaktif yang merender spesifikasi OpenAPI dan menyediakan pengujian request dari browser. Halaman dokumentasi mengambil renderer Scalar dari jsDelivr; spesifikasi OpenAPI tetap dilayani oleh backend lokal.

## Cara mencoba endpoint yang perlu login

Panggil `POST /api/v1/auth/login` di halaman `/docs` dengan email dan password akun. Jika login berhasil, server memasang cookie `yogya_tourism_session` secara otomatis. Request **Try it** berikutnya dari origin yang sama memakai cookie tersebut. `system_admin` pertama dibuat melalui skrip lokal, bukan pendaftaran publik:

```bash
cd backend
# Isi ADMIN_BOOTSTRAP_EMAIL dan ADMIN_BOOTSTRAP_PASSWORD sementara di .env.local
npm run admin:create
```

Hapus nilai bootstrap dari `.env.local` setelah akun dibuat. Setelah login sebagai admin, buat akun untuk `tourism_officer`, `destination_manager`, `tourism_head`, atau `tourist` melalui `POST /api/v1/admin/users`. Pendaftaran publik hanya membuat role `tourist`.

Jika menerima `401`, login terlebih dulu atau login ulang karena cookie kedaluwarsa. `403` berarti akun sudah login tetapi rolenya tidak diizinkan memakai endpoint itu. Endpoint publik seperti health, direktori, detail destinasi, rekomendasi, dan daftar kategori tidak perlu login.

## Contoh request dengan curl

Daftar direktori:

```bash
curl 'http://localhost:3001/api/v1/destinations?kind=tourism_village&page=1&limit=20'
```

Minta rekomendasi:

```bash
curl -X POST 'http://localhost:3001/api/v1/recommendations' \
  -H 'Content-Type: application/json' \
  -d '{
    "interests": ["budaya", "sejarah"],
    "maxBudgetIdr": 50000,
    "maxDurationMinutes": 180,
    "accessibilityRequirements": ["step-free"],
    "limit": 10
  }'
```

Kategori minat harus cocok dengan slug kategori yang terdaftar. Contoh di atas menunjukkan format request; tidak mengasumsikan kategori atau destinasi tersebut sudah tersedia di database.

Untuk mencoba dari terminal, simpan cookie login ke file sementara lokal:

```bash
curl -i -c /tmp/yogya-api-cookies.txt \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.test","password":"GANTI_DENGAN_PASSWORD_ANDA"}' \
  'http://localhost:3001/api/v1/auth/login'

curl -b /tmp/yogya-api-cookies.txt 'http://localhost:3001/api/v1/admin/users'
```

Ganti email dan password contoh dengan akun lokal Anda. File cookie berisi sesi login; jangan dibagikan atau di-commit.

## Kelompok endpoint

Semua operasi aplikasi memakai prefix `/api/v1`.

| Kelompok | Contoh endpoint | Akses |
|---|---|---|
| Health | `GET /health` | Publik |
| Direktori | `GET /destinations`, `GET /destinations/{slug}` | Publik |
| Rekomendasi | `POST /recommendations` | Publik |
| Login | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Register/login publik; `/me` perlu sesi |
| Kategori | `GET /categories`, `POST /categories` | Daftar publik; tambah oleh staf/admin |
| Itinerary | `/itineraries` dan `/itineraries/{id}/stops` | Tourist; data hanya terlihat pemiliknya |
| Pengelolaan | `/management/change-requests`, `/management/destination-managers` | Destination manager mengajukan; staf meninjau/menugaskan |
| Katalog staf | `/staff/destinations` | Tourism officer dan system admin |
| Statistik | `GET /analytics/summary` | Tourism head, tourism officer, system admin |
| Admin | `/admin/users`, `/admin/audit-logs`, `/admin/system/health`, `/admin/map-integrations` | System admin |

Detail field, batas nilai, status response, dan skema objek ada pada spesifikasi OpenAPI dan tampilan Scalar. Harga serta anggaran memakai satuan rupiah. Perkiraan itinerary hanya menjumlahkan tiket dan durasi kunjungan; rute peta belum tersedia sampai penyedia peta dipilih dan dikonfigurasi.

## Memperbarui dokumentasi

Setiap kali endpoint atau format request/response berubah, perbarui `src/lib/openapi.ts`. Perubahan itu langsung terlihat di `/docs` dan `/api/openapi.json`; dokumentasi ini menjelaskan cara menjalankan dan membacanya.
