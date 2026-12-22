# SapaJogja Frontend

Antarmuka Sistem Informasi & Rekomendasi Destinasi Wisata Kota Yogyakarta
(Next.js App Router, TypeScript, Tailwind CSS, Leaflet).

## Menjalankan

Backend harus aktif di `http://localhost:3001`; request `/api/v1/*` diproxy lewat `next.config.ts`.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run lint
```

Pengunjung dapat membuat rencana perjalanan sementara dan menambahkan destinasi dari
halaman utama atau halaman Rencana tanpa login. Draf tersimpan di browser
selama 1 jam; masuk atau daftar sebagai wisatawan untuk menyimpannya ke akun.

## Data demo

Dengan backend aktif dan akun admin tersedia:

```bash
node scripts/seed-demo.mjs
```

Skrip memakai API backend (kategori + 8 destinasi) dan foto di `public/images/`.

## Struktur

- `src/app` halaman publik, `/itineraries`, `/staff`, `/management`, `/admin`
- `src/components` komponen UI, shell internal, peta Leaflet (dimuat `ssr: false`)
- `src/lib/api.ts` klien API bertipe sesuai route backend
- `design_system_ui_guidelines_sapajogja.md`, `product_requirements_document_prd_sapajogja.md` acuan desain dan produk
