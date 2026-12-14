# Product Requirements Document (PRD) — JogjaLoka Frontend

**Nama Produk:** JogjaLoka  
**Subjudul Resmi:** Sistem Informasi & Rekomendasi Destinasi Wisata Kota Yogyakarta  
**Lingkup Dokumen:** Pengembangan Aplikasi Frontend (`frontend/`)  
**Target:** Proyek Tugas Besar & Demo Expo Informatika  

---

## 1. Tujuan & Batasan Proyek (Strict Guardrails)

### 1.1 Tujuan Produk
Membangun antarmuka web modern, cepat, dan tepat guna untuk membantu wisatawan menemukan destinasi budaya, desa wisata, serta destinasi alternatif penyeimbang keramaian di Kota Yogyakarta, sekaligus menyediakan portal tata kelola data bagi Staff Pengelola, Manajemen Dinas, dan System Admin.

### 1.2 Batasan Mutlak Pengembangan (Wajib Dipatuhi Agen AI)
1. **Isolasi Direktori:** Seluruh kode, aset, konfigurasi, dan dokumentasi HANYA boleh dibuat dan diubah di dalam direktori `frontend/`.
2. **Dilarang Menyentuh Backend:** Tidak diperbolehkan mengubah, menghapus, memformat, atau menambah file apa pun di dalam `backend/` maupun file konfigurasi di root repository. Folder `backend/` hanya boleh dibaca sebagai referensi kontrak API.
3. **Integrasi Tanpa CORS (Proxy):**
   - Server backend berjalan di `http://localhost:3001` dengan prefix `/api/v1`.
   - Aplikasi frontend berjalan di `http://localhost:3000`.
   - `frontend/next.config.ts` WAJIB mengonfigurasi `rewrites()` untuk meneruskan `/api/v1/:path*` ke `http://localhost:3001/api/v1/:path*` agar autentikasi berbasis sesi/cookie berjalan mulus pada satu origin.
4. **Kepatuhan Kontrak API:** Seluruh tipe data TypeScript, parameter query, payload request, dan pembacaan response WAJIB merujuk 100% pada `frontend/API_CONTRACT.md` dan implementasi asli di `backend/src/app/api/v1/`.
5. **Anti-Slop Copywriting & UI:** Dilarang menggunakan emoji di elemen UI, dilarang membuat klaim/statistik palsu (hardcoded), dan dilarang menampilkan fitur yang tidak didukung oleh endpoint backend.

---

## 2. Arsitektur Informasi & Peran Pengguna

Aplikasi dibagi menjadi **2 App Shell**:
1. **Portal Publik & Wisatawan:** Mengutamakan eksplorasi editorial, pencarian spasial berbasis peta, dan penyusunan rencana perjalanan.
2. **Workspace Internal (Staff, Manajemen, System Admin):** Menggunakan satu layout sidebar terpadu yang menyesuaikan menu secara otomatis berdasarkan `role` dari `GET /api/v1/auth/me`.

| Peran (`role`) | Halaman yang Dapat Diakses | Redirect Setelah Login |
| :--- | :--- | :--- |
| **Tamu (Guest)** | `/`, `/destinations`, `/destinations/[slug]`, `/recommendations`, `/login`, `/register` | — |
| **Wisatawan** | Semua halaman Publik + `/itineraries`, `/itineraries/[id]` | `/itineraries` |
| **Staff / Pengelola** | Semua halaman Publik + `/staff/destinations` | `/staff/destinations` |
| **Manajemen / Dinas** | Semua halaman Publik + `/management/change-requests`, `/management/managers` | `/management/change-requests` |
| **System Admin** | Semua halaman Publik + `/admin`, `/admin/users`, `/admin/audit-logs`, `/admin/maps` | `/admin` |

---

## 3. Spesifikasi Global Shell (Portal Publik)

### 3.1 Sticky Navbar
* **Struktur Layout:** 3 zona horizontal (Kiri: Brand, Tengah: Navigasi, Kanan: Utilitas).
* **Zona Kiri:** Logo SVG **Joglo Pin** + teks `JogjaLoka` (tautan ke `/`).
* **Zona Tengah:** 4 menu navigasi: `Beranda` (`/`), `Destinasi` (`/destinations`), `Rekomendasi` (`/recommendations`), `Itinerary` (`/itineraries`).
* **Zona Kanan:**
  * Tombol pencarian cepat (`Cari destinasi...` / shortcut `Ctrl+K`) yang membuka modal pencarian instan (`Command`).
  * Jika belum login: tombol `Masuk` (`/login`).
  * Jika sudah login: menu profil menampilkan nama user, label peran, pintasan ke workspace peran (jika Staff/Manajemen/Admin), dan tombol `Keluar` (`POST /api/v1/auth/logout`).

### 3.2 Editorial Footer
* **Isi:** Logo **JogjaLoka**, deskriptor *"Sistem Informasi & Rekomendasi Destinasi Wisata Kota Yogyakarta"*, 2 kolom tautan cepat (*Eksplorasi*: Destinasi, Desa Wisata, Alternatif Sepi, Rekomendasi; *Layanan*: Rencana Perjalanan, Masuk Portal), dan baris hak cipta di bagian bawah.

---

## 4. Spesifikasi Detail Per Halaman — Portal Publik

### Halaman 1: Beranda (`/`)
* **Konsep Layout:** Editorial pariwisata kota budaya (ritme asimetris, ruang bernapas lega, data langsung dari API).
* **Endpoint:** `GET /api/v1/destinations`, `GET /api/v1/categories`.
* **Struktur & Copywriting:**
  1. **Hero Section (Split 2 Kolom):**
     * *Eyebrow:* `DINAS PARIWISATA KOTA YOGYAKARTA`
     * *Headline:* `Jelajahi Pusaka dan Sudut Tenang Yogyakarta`
     * *Subheadline:* `Temukan cagar budaya, desa wisata, hingga destinasi alternatif terverifikasi untuk rencana perjalanan yang lebih bermakna.`
     * *Komponen Aksi:* Kotak pencarian terpadu (Input teks placeholder `"Cari Taman Sari, Kotagede, atau desa wisata..."` + pilihan jenis `Semua` / `Objek Wisata` / `Desa Wisata` + tombol `Jelajahi` yang mengarah ke `/destinations` dengan query params).
     * *Sisi Kanan:* Kartu visual destinasi unggulan (diambil dari destinasi `published` pertama yang memiliki foto) lengkap dengan caption nama destinasi dan status `Terverifikasi`.
  2. **Seksi Destinasi Alternatif (`is_alternative = true`):**
     * *Judul Seksi:* `Alternatif Jauh dari Keramaian`
     * *Subjudul:* `Pilihan tempat bernuansa autentik untuk menikmati Yogyakarta dengan ritme lebih santai.`
     * *Tautan Kanan:* `Lihat semua alternatif →` (ke `/destinations?is_alternative=true`).
     * *Layout:* Grid asimetris 1 kartu besar (kiri) + 2 kartu horizontal ringkas (kanan).
  3. **Seksi Jelajah Kategori & Desa Wisata:**
     * *Judul Seksi:* `Telusuri Berdasarkan Minat`
     * *Isi:* Grid kartu kategori dari `GET /api/v1/categories` (ikon tipis + nama kategori). Klik kategori langsung memfilter `/destinations`.
     * *Sorotan Desa Wisata:* Baris khusus menampilkan destinasi bertipe `tourism_village` dengan judul `Kehangatan Desa Wisata`.
  4. **Banner Ajak Susun Itinerary:**
     * *Headline:* `Susun Rute Harian Tanpa Repot`
     * *Deskripsi:* `Pilih destinasi favoritmu, atur urutan kunjungan, dan pantau estimasi durasi serta biaya tiket secara otomatis.`
     * *CTA:* Tombol utama `Mulai Susun Itinerary` (`/itineraries`) dan tombol sekunder `Coba Rekomendasi` (`/recommendations`).
* **Empty State:** Jika database destinasi masih kosong, tampilkan pesan ramah: *"Katalog destinasi sedang disiapkan. Masuk sebagai administrator untuk menambahkan destinasi pertama."*

---

### Halaman 2: Katalog Destinasi (`/destinations`)
* **Konsep Layout:** Split-view spasial (60% kiri daftar kartu scrollable, 40% kanan peta interaktif sticky).
* **Endpoint:** `GET /api/v1/destinations`, `GET /api/v1/categories`.
* **Struktur & Interaksi:**
  1. **Sticky Category & Filter Bar (di bawah Navbar):**
     * Bar kategori horizontal yang dapat digeser: `Semua`, daftar kategori dari API, serta filter cepat `Desa Wisata` dan `Alternatif Sepi`.
     * Tombol `Filter` di kanan membuka laci filter (`Sheet`) berisi:
       * Jenis Wisata (`Semua`, `Objek Wisata`, `Desa Wisata`)
       * Tingkat Keramaian (`Sepi / Rendah`, `Sedang`, `Ramai / Tinggi`)
       * Rentang Harga Tiket (`Gratis`, `Maksimal Rp25.000`, `Maksimal Rp50.000`, `Semua`)
       * Fitur Aksesibilitas (checkbox)
       * Tombol `Terapkan Filter` dan `Reset`.
     * Pada layar mobile, sediakan tombol toggle `Tampilkan Peta` / `Tampilkan Daftar`.
  2. **Panel Kiri — Grid Kartu Destinasi (2 Kolom Desktop):**
     * Header ringkas: `"Menampilkan [X] destinasi"` + dropdown urutkan.
     * **Anatomi Setiap Kartu (Maksimal 4 Elemen):**
       * Foto rasio `16:10` (fallback editorial jika `photo_urls` kosong).
       * Maksimal 1 badge di atas judul (`Alternatif Sepi` atau `Desa Wisata`).
       * Nama destinasi + baris metadata (`alamat singkat • durasi kunjungan`).
       * Baris bawah: Harga tiket (`Gratis` atau `Rp15.000`) + tombol `+ Itinerary`.
     * *Interaksi:* Hover pada kartu menyorot pin destinasi terkait di peta kanan.
  3. **Panel Kanan — Peta Interaktif (Leaflet / OpenStreetMap):**
     * Menampilkan pin seluruh destinasi hasil filter yang memiliki `latitude` & `longitude`.
     * Klik pin menampilkan *popup card* mini (foto, nama, harga, tautan `Lihat Detail`).
* **Empty State:** *"Tidak ada destinasi yang sesuai dengan filter saat ini."* + tombol `Reset Semua Filter`.

---

### Halaman 3: Detail Destinasi (`/destinations/[slug]`)
* **Konsep Layout:** Editorial header + Galeri Bento + Konten 2 Kolom (8 kolom detail, 4 kolom sticky utility card).
* **Endpoint:** `GET /api/v1/destinations/[slug]`, `GET /api/v1/itineraries`, `POST /api/v1/itineraries/[id]/stops`.
* **Struktur & Copywriting:**
  1. **Header:** Breadcrumb (`Beranda / Destinasi / [Nama]`), Judul destinasi, alamat lengkap, dan badge status (`Objek Wisata`/`Desa Wisata`, `Terverifikasi` jika `verified`, serta indikator keramaian).
  2. **Galeri Foto:** 1 foto utama besar + foto pendukung dari `photo_urls` (dapat diklik untuk memperbesar dalam modal).
  3. **Kolom Kiri (Navigasi Tab):**
     * *Tab Ringkasan:* Paragraf ringkas (`summary`) dan uraian lengkap (`description`).
     * *Tab Jam Buka & Fasilitas:* Tabel jam operasional harian dari `opening_hours` dan daftar chip `facilities`.
     * *Tab Aksesibilitas:* Daftar `accessibility_features` yang tersedia di lokasi.
     * *Tab Lokasi:* Peta Leaflet fokus ke titik koordinat + tombol `Buka di Google Maps`.
  4. **Kolom Kanan (Sticky Utility Card):**
     * Menampilkan **Tiket Masuk** (`ticket_price_idr`), **Estimasi Kunjungan** (`visit_duration_minutes`), dan **Tingkat Keramaian** (`popularity_level`).
     * Tombol utama: `Tambahkan ke Itinerary` → membuka modal untuk memilih rencana perjalanan milik user (atau mengarahkan ke `/login` jika belum masuk).

---

### Halaman 4: Rekomendasi Cerdas (`/recommendations`)
* **Konsep Layout:** Guided Discovery (panel preferensi ringkas di atas + hasil grid terkurasi di bawah).
* **Endpoint:** `GET /api/v1/recommendations`, `GET /api/v1/categories`.
* **Struktur & Copywriting:**
  * *Headline:* `Rekomendasi Sesuai Gaya Perjalananmu`
  * *Subheadline:* `Atur anggaran, waktu luang, dan preferensi suasana untuk mendapatkan saran destinasi terbaik di Kota Yogyakarta.`
  * **Panel Preferensi:** Kategori, Jenis Wisata, Batas Harga Tiket, Durasi Tersedia, dan sakelar `Prioritaskan destinasi alternatif sepi`.
  * **Kartu Hasil:** Sama seperti kartu katalog, ditambah 1 baris penjelasan kecocokan di bagian atas kartu dan tombol aksi langsung `+ Itinerary`.

---

### Halaman 5: Penyusun Itinerary (`/itineraries` & `/itineraries/[id]`)
* **Konsep Layout:** Daftar rencana (`/itineraries`) dan Two-Pane Interactive Workspace (`/itineraries/[id]`).
* **Endpoint:** `GET/POST /api/v1/itineraries`, `GET/PATCH/DELETE /api/v1/itineraries/[id]`, `POST/PATCH/DELETE /api/v1/itineraries/[id]/stops`.
* **Halaman Daftar (`/itineraries`):**
  * Header `Rencana Perjalanan Saya` + tombol `+ Buat Rencana Baru` (membuka modal input judul & catatan).
  * Jika belum login: *Empty state* `"Masuk untuk Menyimpan Rencana Perjalanan"` dengan tombol `Masuk` dan `Daftar Akun`.
* **Halaman Workspace (`/itineraries/[id]`):**
  * **Panel Kiri (55% — Timeline Perhentian):**
    * Judul rencana (bisa diedit) + tombol hapus rencana.
    * **Summary Strip (3 Metrik Otomatis):** `Total Destinasi`, `Estimasi Durasi` (jam/menit), dan `Estimasi Tiket` (Rp).
    * **Daftar Perhentian Bernomor (`1`, `2`, `3`...):** Menampilkan thumbnail, nama destinasi, durasi, tiket, tombol geser urutan (naik/turun), dan tombol hapus.
    * **Tambah Perhentian Inline:** Kotak pencarian destinasi di bagian bawah timeline untuk langsung menambahkan stop baru tanpa pindah halaman.
  * **Panel Kanan (45% — Peta Rute Sticky):**
    * Peta Leaflet dengan pin bernomor sesuai urutan timeline yang terhubung garis rute putus-putus (*polyline*).

---

### Halaman 6: Autentikasi (`/login` & `/register`)
* **Konsep Layout:** Split screen 50/50 (Kiri: Form bersih, Kanan: Visual arsitektur Yogyakarta + kutipan singkat JogjaLoka).
* **Endpoint:** `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `GET /api/v1/auth/me`.
* **Copywriting:**
  * `/login`: Judul `Masuk ke JogjaLoka`, subjudul `Kelola rencana perjalanan atau akses portal pengelola destinasi.`, input `Email` & `Kata Sandi`, tombol `Masuk`, tautan `Belum punya akun? Daftar di sini`.
  * `/register`: Judul `Buat Akun Wisatawan`, input `Nama Lengkap`, `Email`, `Kata Sandi` (dengan petunjuk syarat panjang karakter sesuai validasi backend), tombol `Daftar`.

---

## 5. Spesifikasi Detail Per Halaman — Workspace Internal

Semua halaman berikut menggunakan **1 Shell Sidebar Terpadu** dengan breadcrumb di atas dan tabel/form yang padat namun mudah dipindai.

### 5.1 Portal Staff Pengelola (`/staff/destinations`)
* **Endpoint:** `GET/POST /api/v1/staff/destinations`, `GET/PATCH/DELETE /api/v1/staff/destinations/[id]`.
* **Isi:**
  * Header `Destinasi Kelolaan` + tombol `+ Tambah Destinasi`.
  * Tabel daftar destinasi (Nama, Jenis, Status Publikasi, Status Verifikasi, Tiket, Aksi `Edit`).
  * Form tambah/edit destinasi (dalam modal lebar/drawer) yang memetakan input ramah pengguna ke struktur JSON backend (`opening_hours`, `facilities`, `accessibility_features`, `photo_urls`, serta koordinat `latitude`/`longitude`).

### 5.2 Portal Manajemen Dinas (`/management/change-requests` & `/management/managers`)
* **Endpoint:** `GET/POST /api/v1/management/change-requests`, `GET/PATCH /api/v1/management/change-requests/[id]`, `GET/POST /api/v1/management/destination-managers`.
* **Halaman Inbox Verifikasi (`/management/change-requests`):**
  * Filter tab status (`Semua`, `Menunggu Tinjauan`, `Disetujui`, `Perlu Revisi`).
  * Tabel daftar pengajuan perubahan data.
  * **Diff Review Drawer:** Klik baris membuka laci kanan yang membandingkan **Data Saat Ini** vs **Usulan Perubahan**, kolom catatan peninjau, serta tombol `Setujui` dan `Minta Revisi` dengan dialog konfirmasi.
* **Halaman Penugasan Pengelola (`/management/managers`):**
  * Tabel daftar pengelola beserta destinasi yang ditugaskan + modal `+ Tugaskan Pengelola`.

### 5.3 Command Center System Admin (`/admin/*`)
* **Dashboard Utama (`/admin`):**
  * **Endpoint:** `GET /api/v1/analytics/summary`, `GET /api/v1/admin/system/health`.
  * **Isi:** 4 kartu KPI ringkasan (Total Destinasi, Desa Wisata/Alternatif, Total Itinerary, Pengajuan Pending), grafik distribusi kategori/keramaian, serta kartu status **Kesehatan Sistem** (status API & koneksi database MySQL).
* **Manajemen Pengguna (`/admin/users`):**
  * **Endpoint:** `GET/POST /api/v1/admin/users`, `PATCH/DELETE /api/v1/admin/users/[id]`.
  * **Isi:** Tabel akun dengan filter peran, tombol `+ Tambah Pengguna`, ubah peran, dan hapus akun (dengan dialog konfirmasi).
* **Log Audit (`/admin/audit-logs`):**
  * **Endpoint:** `GET /api/v1/admin/audit-logs`.
  * **Isi:** Tabel kronologis aktivitas sistem (`Waktu`, `Aktor`, `Aksi`, `Entitas`, `ID Entitas`) dengan fitur klik baris untuk melihat detail JSON `metadata`.
* **Integrasi Peta (`/admin/maps`):**
  * **Endpoint:** `GET/PATCH /api/v1/admin/map-integrations`.
  * **Isi:** Kartu formulir pengaturan provider peta dan konfigurasi integrasi yang terhubung langsung ke backend.

---

## 6. Standar Kualitas & Penanganan Kondisi Khusus

1. **Loading State:** Setiap halaman yang memuat data API wajib menampilkan *Skeleton Loader* yang bentuknya menyerupai kartu/tabel asli (bukan sekadar teks `"Loading..."`).
2. **Error Handling:** Jika API mengembalikan status `4xx`/`5xx`, tampilkan pesan kesalahan yang jelas dan manusiawi melalui notifikasi toast (`Sonner`) atau banner inline, lengkap dengan tombol `Coba Lagi`.
3. **Auth Guard:** Halaman terproteksi (`/itineraries`, `/staff/*`, `/management/*`, `/admin/*`) wajib memverifikasi sesi melalui `GET /api/v1/auth/me` dan mengarahkan pengguna yang tidak berwenang ke halaman `/login` atau menampilkan halaman `Akses Ditolak (403)` yang rapi.
4. **Responsivitas:** Seluruh halaman publik wajib nyaman diakses di layar mobile (`375px`), tablet (`768px`), dan desktop (`1280px+`).