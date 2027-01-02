# Sistem Rekomendasi Destinasi Wisata Kota Yogyakarta

Proyek kelompok mata kuliah Pengembangan Aplikasi Berbasis Web (SIF302), Fokus IMO (Kelompok 6). Aplikasi dirancang untuk membantu wisatawan menemukan destinasi di Kota Yogyakarta berdasarkan minat, anggaran, durasi, dan kebutuhan aksesibilitas, sekaligus memberi eksposur pada destinasi alternatif dan kampung wisata.

## Struktur proyek

```text
backend/   API Next.js App Router
frontend/  Aplikasi antarmuka (disiapkan untuk tahap berikutnya)
```

Backend dan frontend dikembangkan terpisah. Backend menggunakan Next.js Route Handlers sebagai API HTTP. Setiap tahap akan dibuat sebagai perubahan kecil yang bisa ditinjau sebelum fitur berikutnya ditambahkan.

## Tahapan pengembangan backend

1. **Fondasi API** — aplikasi Next.js terpisah dan endpoint health-check.
2. **Katalog dan rekomendasi** — koneksi MySQL, skema destinasi, pencarian/filter/detail, validasi preferensi, dan rekomendasi yang menjelaskan alasan serta menerapkan batas anggaran, durasi, aksesibilitas, alternatif, dan kampung wisata.
3. **Perjalanan dan akun** — autentikasi, peran pengguna, itinerary privat, estimasi biaya/durasi, analitik, audit, administrasi pengguna, dan konfigurasi integrasi peta.
4. **Operasional destinasi** — CRUD oleh staf, penugasan pengelola, pengajuan perubahan dan alur verifikasi oleh staf.
5. **Operasional sistem** — backup/restore database lokal dan pemeriksaan kesehatan layanan.

Tahap 2 backend sekarang mencakup logika lintas semua peran yang disebutkan dokumen: wisatawan, pengelola destinasi, staf Dinas, kepala Dinas, dan administrator sistem. Dasbor dan administrasi sistem memang fitur stakeholder di P17, bukan MVP utama; implementasi dasar peran tersebut disediakan untuk menghubungkan semua alur sesuai permintaan.

## Tahap 1 — fondasi API

Endpoint `GET /api/v1/health` memeriksa bahwa proses aplikasi API aktif. Respons `database: not_configured` berarti koneksi basis data belum disiapkan dan endpoint ini tidak memvalidasi kesehatan database.

Jalankan backend dari folder `backend/`:

```bash
npm install
npm run dev
```

Lalu akses `http://localhost:3001/api/v1/health`. Backend menggunakan port `3001` agar terpisah dari port frontend development `3000`.

## Tahap 2 — MySQL dan katalog destinasi

Konfigurasi lokal MAMP (kredensial pengembangan saja):

```bash
cp backend/.env.example backend/.env.local
cd backend
npm install
npm run db:migrate
```

Sesuaikan `DB_USER` dan `DB_PASSWORD` dengan MySQL lokal Anda. Migrasi membuat database `yogyakarta_tourism` jika belum ada, lalu tabel katalog, akun/peran, sesi, penugasan pengelola, permintaan perubahan, itinerary, analitik, audit, dan integrasi peta. Tidak ada destinasi contoh yang ditambahkan karena sumber dataset resmi belum ditetapkan. Jam buka disimpan sebagai JSON mingguan, misalnya `{"monday":[{"open":"09:00","close":"17:00"}]}`; hari yang tidak diketahui dibiarkan tanpa properti dan hari tutup diwakili array kosong. Endpoint health-check mengembalikan HTTP 503 sampai MySQL pada database tersebut dapat dihubungi.

Endpoint inti tahap 2:

- `GET /api/v1/destinations` — cari/filter direktori; menerima `q`, `category`, `kind`, `location`, `minPrice`, `maxPrice`, `facility`, `accessibility`, `openNow`, `page`, dan `limit`.
- `GET /api/v1/destinations/{slug}` — detail destinasi yang sudah dipublikasikan dan diverifikasi.
- `POST /api/v1/recommendations` — input minat, batas anggaran/waktu, dan kebutuhan aksesibilitas; hasil hanya berisi data yang memenuhi batas tersebut.

## Alur peran dan endpoint

Sesi memakai cookie `HttpOnly`, token acak tersimpan dalam bentuk hash, masa aktif 12 jam, dan sandi disimpan dengan `scrypt`. Pendaftaran publik hanya membuat wisatawan; peran internal dibuat administrator. Semua API berada di bawah `/api/v1`.

| Peran | Alur utama | Endpoint |
|---|---|---|
| Wisatawan | Daftar/masuk, cari, minta rekomendasi, susun itinerary milik sendiri | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `GET/POST /itineraries`, `GET/PATCH/DELETE /itineraries/{id}`, `PUT /itineraries/{id}/stops` |
| Pengelola destinasi | Mengirim usulan destinasi baru/perubahan untuk ditinjau; hanya dapat mengubah destinasi yang ditugaskan | `POST /management/change-requests`, `GET /management/change-requests` |
| Staf Dinas | Mengelola kategori dan destinasi, menugaskan pengelola, menyetujui/menolak usulan | `GET/POST /staff/destinations`, `PUT/DELETE /staff/destinations/{id}`, `GET/POST /categories`, `POST /management/destination-managers`, `PATCH /management/change-requests/{id}` |
| Kepala Dinas | Melihat tren minat, eksposur destinasi alternatif/kampung wisata, dan ringkasan pencarian | `GET /analytics/summary?days=30` |
| Administrator sistem | Membuat/mengubah akun, melihat audit/kesehatan, menyimpan kunci peta terenkripsi | `GET/POST /admin/users`, `PATCH /admin/users/{id}`, `GET /admin/audit-logs`, `GET /admin/system/health`, `GET/PUT /admin/map-integrations` |

Staf yang menyetujui permintaan mengubah data katalog dan statusnya menjadi terbit/terverifikasi; data tersebut langsung tersedia untuk direktori, rekomendasi, dan itinerary. Penolakan menyimpan catatan peninjauan tanpa mengubah data publik. Pengelola hanya melihat pengajuannya sendiri, sementara staf dapat meninjau daftar seluruh permintaan. Setiap tindakan penting dicatat ke audit log. Kepala Dinas memiliki akses ringkasan analitik, sedangkan admin mengelola akun dan konfigurasi sistem.

Untuk membuat akun administrator pertama, isi `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD` (minimal 12 karakter), dan opsional `ADMIN_BOOTSTRAP_NAME` di `backend/.env.local`, jalankan `npm run admin:create` dari `backend/`, lalu segera hapus nilai bootstrap tersebut. Skrip menolak membuat akun bootstrap bila sudah ada administrator. Admin berikutnya dapat dibuat melalui API.

### Itinerary dan peta

Contoh membuat itinerary: `POST /api/v1/itineraries` dengan `{"title":"Wisata akhir pekan","startDate":"2026-11-28","endDate":"2026-11-29","dailyBudgetIdr":150000}`. Untuk menetapkan sekaligus mengurutkan perhentian, kirim `PUT /api/v1/itineraries/{id}/stops` dengan `{"destinationIds":["id-destinasi-1","id-destinasi-2"]}`. Maksimal 30 destinasi. Biaya tiket dan durasi dijumlahkan dari data katalog; jika ada nilai belum diketahui, total terkait bernilai `null`. Keduanya belum mencakup transportasi atau konsumsi. `routeStatus` tetap `map_provider_not_configured` sampai penyedia peta dipilih.

Administrator dapat mengatur penyedia/kunci melalui endpoint map-integrations. Tetapkan `APP_ENCRYPTION_KEY` sebagai 64 karakter hex (buat dengan `openssl rand -hex 32`) di environment backend; kunci API disimpan terenkripsi AES-256-GCM dan tidak pernah dikembalikan oleh endpoint GET.

### Backup lokal

`npm run db:backup` membuat dump SQL lokal ke `backend/backups/` (direkomendasikan untuk dicadangkan dengan aman). Di macOS, skrip mencoba lokasi `mysqldump` MAMP; atur `MYSQLDUMP_PATH` bila berbeda. Restore menjalankan SQL dan menimpa isi database lokal proyek, jadi pastikan file backup benar sebelum menjalankan `npm run db:restore -- <file-backup.sql>`. Perintah meminta konfirmasi nama database dan dibatasi ke `localhost`/`127.0.0.1`/`::1` serta database `yogyakarta_tourism`; atur `MYSQL_PATH` untuk lokasi program `mysql` jika perlu. Operasi backup/restore dijalankan operator lokal setelah masuk sebagai admin sistem.

Contoh body untuk `POST /api/v1/recommendations`:

```json
{
  "interests": ["budaya", "sejarah"],
  "maxBudgetIdr": 50000,
  "maxDurationMinutes": 180,
  "accessibilityRequirements": ["step-free"],
  "limit": 10
}
```

Slug minat harus cocok dengan kategori yang sudah dimasukkan ke database. Contoh di atas hanya menunjukkan bentuk request, bukan kategori atau data wisata yang sudah tersedia.

Bobot awal rekomendasi: 100 poin per kategori minat yang cocok, bonus 30 untuk kampung wisata, bonus 20 untuk destinasi alternatif, lalu bonus kecil untuk biaya dan durasi yang lebih hemat. Hasil menjelaskan kecocokan kategori, biaya, waktu, dan label alternatif/kampung wisata. Aturan ini dapat ditinjau ulang dengan data evaluasi nanti; bukan model yang sudah divalidasi lapangan.

## Kinerja dan pengukuran

Target proposal T5 adalah waktu muat halaman maksimal 2 detik dan respons rekomendasi/rute maksimal 3 detik. Backend mengurangi baca berulang dengan cache lokal 30 detik (maksimal 256 hasil, dibersihkan saat staf mengubah katalog atau kategori), indeks komposit untuk katalog dan analitik, pemilihan kandidat rekomendasi lewat data ringkas sebelum mengambil detail, serta satu query batch untuk mencatat event rekomendasi.

Pemeriksaan lokal pada 26 November 2026 memakai MySQL MAMP dan 5.002 destinasi sintetis sementara, 40 request serial setelah pemanasan, mengonsumsi seluruh body respons. Respons rekomendasi mendapat p95 14,1 ms saat cache belum terisi dan 14,2 ms untuk preferensi berulang; direktori mendapat p95 20,7 ms saat filter/halaman belum tersimpan dan 13,3 ms untuk halaman berulang. Data pengukuran sementara sudah dihapus. Angka ini mengukur backend lokal dalam mode development, bukan hasil Lighthouse, produksi, atau ribuan pengguna bersamaan. Belum ada halaman frontend implementasi di folder `frontend/`, dan penyedia peta belum dipilih; target waktu muat halaman dan rute belum bisa dinyatakan tercapai. Uji beban JMeter dan Lighthouse tetap diperlukan pada frontend serta server deployment.

## Acuan spesifikasi dan keputusan terbuka

Spesifikasi P17 menetapkan lima fitur MVP: direktori destinasi, preferensi perjalanan, rekomendasi personal, rute/itinerary, dan pengelolaan destinasi. Pilihan DBMS telah ditetapkan ke MySQL lokal dan algoritma awal berbasis aturan yang dapat dijelaskan; sumber dataset, penyedia peta, cara menghitung biaya/waktu, dan alur persetujuan perubahan destinasi masih perlu diputuskan.

Dokumen proyek lainnya memberikan target awal seperti waktu respons rekomendasi maksimal 3 detik dan 500 pengguna bersamaan pada rencana komunikasi. Ini adalah target yang direncanakan, belum merupakan hasil pengujian atau kapasitas yang terukur. Angka batas anggaran pada dokumen berbeda; RAB terlampir berjumlah Rp250 juta, sementara template memberi batas maksimum Rp275 juta dan WBS mencantumkan Rp250 juta. Perbedaan tersebut tidak mengubah perilaku aplikasi.

## Anggota kelompok

| NIM | Nama | Peran pada dokumen proyek |
|---|---|---|
| 25523246 | Zahra Maziluna Putri Aditia | Project Manager |
| 25523253 | Amadeus Dharma Akbarindra | Anggota |
| 25523065 | Muhammad Ziaul Haq | Anggota |
| 25523064 | Syahrul Imtikhan Ahmad | Anggota |

## Menjalankan dengan Docker (Next.js + MariaDB + nginx + Nagios)

Seluruh backend bisa dijalankan lewat Docker Compose: `web` (nginx reverse proxy),
`app` (Next.js API), `db` (MariaDB 11.4), dan `nagios` (monitoring).

```bash
git clone https://github.com/syhrxul/Informasi-destinasi-wisata-di-Kota-Yogyakarta-.git
cd Informasi-destinasi-wisata-di-Kota-Yogyakarta-
cp .env.example .env
# isi DB_PASSWORD, DB_ROOT_PASSWORD, NAGIOS_PASS, dan APP_ENCRYPTION_KEY (openssl rand -hex 32)
docker compose up -d --build
```

| Service | Image | Port host | Keterangan |
|---|---|---|---|
| `web` | `nginx:1.27-alpine` | `8080 -> 80` | reverse proxy ke `app:3010` |
| `app` | build `./backend` | internal `3010` | Next.js 16; migrasi database otomatis saat start |
| `db` | `mariadb:11.4` | internal `3306` | volume `db_data`, network `backend` (internal) |
| `nagios` | `jasonrivers/nagios` | `8081 -> 80` | UI di `/nagios`, login dari `NAGIOS_USER` / `NAGIOS_PASS` |

Verifikasi:

```bash
curl -s http://localhost:8080/api/v1/health          # {"status":"ok","checks":{"database":"ok"}}
# Nagios: http://localhost:8081/nagios
```

Berkas yang dipakai: `docker-compose.yml`, `backend/Dockerfile`, `backend/.dockerignore`,
`docker/nginx/default.conf`, `docker/nagios/jogjaloka.cfg`, `docker/nagios/localhost.cfg`,
dan `.env.example`. Nagios memantau tiga host: `web-server` (nginx),
`app-server` (Next.js API), `db-server` (MariaDB), ditambah service default `localhost`.

Isi akun admin + data contoh (opsional, setelah stack jalan):

```bash
# 1) administrator pertama
docker compose exec -e ADMIN_BOOTSTRAP_EMAIL=admin@jogjawisata.local \
  -e 'ADMIN_BOOTSTRAP_PASSWORD=AdminJogja2026!' app node scripts/create-admin.mjs

# 2) seed destinasi contoh lewat API (jalankan dari laptop, butuh Node 18+)
API_BASE_URL=http://localhost:8080/api/v1 node frontend/scripts/seed-demo.mjs
```

Catatan:

- Container `app` memakai `NODE_ENV=production`, sehingga cookie sesi bertanda `Secure` —
  login lewat `http://localhost:<port>` tetap jalan di browser modern, tetapi akses dari
  IP LAN (`http://192.168.x.x:8080`) tidak akan menyimpan cookie. Untuk akses LAN pakai
  reverse proxy HTTPS.
- Image `jasonrivers/nagios` hanya tersedia untuk amd64; di laptop Apple Silicon berjalan
  lewat emulasi (lebih lambat saat start).
- Reset total (hapus volume database): `docker compose down -v`
- Log aplikasi: `docker compose logs -f app`
