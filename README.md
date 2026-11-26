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
2. **Model dan penyimpanan destinasi** — finalisasi pilihan database, skema destinasi, konfigurasi lokal, dan data awal.
3. **Direktori destinasi** — pencarian, filter, detail destinasi, validasi parameter, dan kontrak API.
4. **Preferensi dan rekomendasi** — validasi input minat, anggaran, durasi, aksesibilitas; rekomendasi awal yang dapat dijelaskan dan menghormati batas biaya/waktu.
5. **Rute dan itinerary** — susun/ubah itinerary dan hitung estimasi biaya/durasi; integrasi peta menunggu pemilihan penyedia serta definisi sumber datanya.
6. **Pengelolaan data** — pembaruan data destinasi dengan proses verifikasi staf. Peran pengelola yang lebih luas memerlukan keputusan alur persetujuan.
7. **Keamanan, integrasi, dan rilis** — autentikasi staf, izin berbasis peran, pencatatan audit, pembatasan laju, konfigurasi lingkungan, dokumentasi deployment dan pemeriksaan operasional.

Fitur dasbor statistik dan administrasi infrastruktur tercantum pada dokumen kebutuhan yang lebih lama, tetapi spesifikasi P17 terbaru menetapkannya sebagai kebutuhan stakeholder, bukan bagian inti MVP. Fitur tersebut tidak dimasukkan ke tahap inti tanpa keputusan kelompok.

## Status tahap 1

Endpoint `GET /api/v1/health` memeriksa bahwa proses aplikasi API aktif. Respons `database: not_configured` berarti koneksi basis data belum disiapkan dan endpoint ini tidak memvalidasi kesehatan database.

Jalankan backend dari folder `backend/`:

```bash
npm install
npm run dev
```

Lalu akses `http://localhost:3000/api/v1/health`.

## Acuan spesifikasi dan keputusan terbuka

Spesifikasi P17 menetapkan lima fitur MVP: direktori destinasi, preferensi perjalanan, rekomendasi personal, rute/itinerary, dan pengelolaan destinasi. Pilihan DBMS, metode/bobot algoritma, sumber dataset, penyedia peta, cara menghitung biaya/waktu, dan alur persetujuan perubahan destinasi masih perlu diputuskan.

Dokumen proyek lainnya memberikan target awal seperti waktu respons rekomendasi maksimal 3 detik dan 500 pengguna bersamaan pada rencana komunikasi. Ini adalah target yang direncanakan, belum merupakan hasil pengujian atau kapasitas yang terukur. Angka batas anggaran pada dokumen berbeda; RAB terlampir berjumlah Rp250 juta, sementara template memberi batas maksimum Rp275 juta dan WBS mencantumkan Rp250 juta. Perbedaan tersebut tidak mengubah perilaku aplikasi.

## Anggota kelompok

| NIM | Nama | Peran pada dokumen proyek |
|---|---|---|
| 25523246 | Zahra Maziluna Putri Aditia | Project Manager |
| 25523253 | Amadeus Dharma Akbarindra | Anggota |
| 25523065 | Muhammad Ziaul Haq | Anggota |
| 25523064 | Syahrul Imtikhan Ahmad | Anggota |
