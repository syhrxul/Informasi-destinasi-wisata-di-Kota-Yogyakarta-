# Design System & UI Guidelines — JogjaLoka

**Brand:** JogjaLoka — *Sistem Informasi & Rekomendasi Destinasi Wisata Kota Yogyakarta*  
**Arah Visual:** *Yogyakarta Modern Editorial* (Sintesis *Kyoto Travel* Editorial + *Airbnb* Split-Map + *Wanderlog* Itinerary + *Linear* Admin)  
**Stack UI:** Next.js App Router + Tailwind CSS + `shadcn/ui` (Radix UI) + `lucide-react` + Leaflet (OpenStreetMap)

---

## 1. Filosofi Desain & Aturan Anti-Slop (Wajib Dipatuhi)

1. **Tanpa Gradasi Neon & Efek Murahan:** Dilarang menggunakan gradasi ungu/biru/cyan pada latar belakang, judul, maupun tombol. Gunakan permukaan solid dengan kontras warna kertas yang halus.
2. **Permukaan & Garis Tipis (Bukan Bayangan Tebal):** Hindari `shadow-xl` atau `shadow-2xl` pada kartu. Pisahkan hierarki elemen menggunakan perbedaan warna permukaan (`#FAF9F6` vs `#FFFFFF`) dan garis tepi tipis `1px` (`#E7E5E0`). Bayangan lembut (`shadow-sm` / `shadow-md`) hanya boleh dipakai pada elemen melayang (*popover*, *dropdown*, *modal*, *map popup*).
3. **Tanpa Emoji di UI:** Dilarang memakai emoji (✨, 🚀, 📍, 🔥, dll.) pada tombol, judul, badge, maupun empty state. Gunakan ikon `lucide-react` secara konsisten (`strokeWidth={1.6}`).
4. **Hemat Warna Aksen:** 90% layar harus didominasi warna netral hangat (*Warm Alabaster*, putih, dan *Warm Charcoal*). Warna primer **Sogan Terracotta (`#9A3412`)** hanya digunakan untuk CTA utama, tab aktif, fokus input, dan pin peta terpilih.
5. **Kepadatan Terkontrol:** Maksimal **1–2 badge** per kartu destinasi. Jangan menjejali kartu dengan deskripsi panjang atau daftar fasilitas; simpan detail tersebut di halaman `/destinations/[slug]`.

---

## 2. Sistem Warna (Color Palette & CSS Tokens)

### 2.1 Palet Utama & Semantik

| Peran Warna | Nama Token | HEX | Penggunaan Spesifik |
| :--- | :--- | :--- | :--- |
| **Canvas Utama** | Warm Alabaster | `#FAF9F6` | Latar belakang utama Portal Publik & Sidebar Internal. |
| **Permukaan Kartu** | Pure Surface | `#FFFFFF` | Kartu destinasi, utility card, modal, dan area kerja tabel internal. |
| **Permukaan Sekunder** | Warm Sand | `#F2EFE9` | Latar footer, skeleton loader, hover baris tabel, dan banner editorial. |
| **Garis & Pembatas** | Stone Hairline | `#E7E5E0` | Border `1px` kartu, navbar, sidebar, input, dan tabel. |
| **Teks Utama** | Warm Charcoal | `#1C1917` | Judul utama, nama destinasi, teks isi utama. |
| **Teks Sekunder** | Warm Stone | `#6B655E` | Metadata (alamat, durasi), subjudul, placeholder, label tabel. |
| **Teks Redup** | Muted Stone | `#9C948B` | Caption kecil, breadcrumb non-aktif, disabled state. |
| **Aksen Primer** | Sogan Terracotta | `#9A3412` | Logo, tombol utama, underline tab aktif, pin peta terpilih. |
| **Aksen Primer Hover** | Deep Sogan | `#7C2D12` | State hover tombol utama dan tautan aksen. |
| **Aksen Lembut** | Terracotta Tint | `#FFF7ED` | Latar highlight lembut untuk item terpilih atau badge sorotan. |
| **Status Positif / Sepi** | Sage Green | `#15803D` | Badge `Terverifikasi`, `Alternatif Sepi`, status `Healthy` (latar `#F0FDF4`). |
| **Status Peringatan / Sedang** | Warm Ochre | `#B45309` | Badge `Pending`, keramaian `Sedang` (latar `#FFFBEB`). |
| **Status Bahaya / Ramai** | Brick Red | `#B91C1C` | Error form, tombol hapus, keramaian `Ramai`, status `Revisi` (latar `#FEF2F2`). |

### 2.2 Konfigurasi Token `shadcn/ui` (`frontend/src/app/globals.css`)

Salin nilai variabel berikut ke dalam `:root` pada `globals.css` agar seluruh komponen `shadcn/ui` otomatis mewarisi identitas **JogjaLoka**:

```css
:root {
  --background: #FAF9F6;
  --foreground: #1C1917;
  --card: #FFFFFF;
  --card-foreground: #1C1917;
  --popover: #FFFFFF;
  --popover-foreground: #1C1917;
  --primary: #9A3412;
  --primary-foreground: #FAF9F6;
  --secondary: #F2EFE9;
  --secondary-foreground: #1C1917;
  --muted: #F2EFE9;
  --muted-foreground: #6B655E;
  --accent: #F2EFE9;
  --accent-foreground: #1C1917;
  --destructive: #B91C1C;
  --destructive-foreground: #FFFFFF;
  --border: #E7E5E0;
  --input: #E7E5E0;
  --ring: #9A3412;
  --radius: 0.5rem;
}
```

---

## 3. Sistem Tipografi (Fonts & Type Scale)

Muat 3 keluarga font melalui `next/font/google` di `frontend/src/app/layout.tsx` dan pasang sebagai CSS variable (`--font-serif`, `--font-sans`, `--font-mono`):

1. **Display / Editorial Serif (`Newsreader`):** Berat `400`, `500`, `600`. Khusus untuk wordmark `JogjaLoka`, Hero Headline, Judul Halaman, dan Nama Destinasi pada halaman detail.
2. **UI & Body Sans (`Plus Jakarta Sans`):** Berat `400`, `500`, `600`, `700`. Untuk navigasi, tombol, deskripsi, nama destinasi di kartu katalog, label form, dan tabel.
3. **Data & Teknis Mono (`JetBrains Mono`):** Berat `400`, `500`. Khusus untuk koordinat, log audit (`/admin/audit-logs`), ID entitas, dan pratinjau JSON.

### Skala Ukuran Font (Type Scale)

| Peran Teks | Font | Ukuran (Desktop / Mobile) | Line Height | Weight | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display (`h1`)** | `Newsreader` | `48px` (`text-5xl`) / `36px` (`text-4xl`) | `1.1` | `500` | `-0.02em` |
| **Page Title (`h1`)** | `Newsreader` | `36px` (`text-4xl`) / `28px` (`text-3xl`) | `1.15` | `500` | `-0.02em` |
| **Section Heading (`h2`)** | `Newsreader` | `28px` (`text-3xl`) / `24px` (`text-2xl`) | `1.2` | `500` | `-0.015em` |
| **Card Title (`h3`)** | `Plus Jakarta Sans` | `16px` (`text-base`) | `1.35` | `600` | `-0.01em` |
| **Body Lead** | `Plus Jakarta Sans` | `18px` (`text-lg`) | `1.6` | `400` | `0` |
| **Body Default** | `Plus Jakarta Sans` | `14px`–`15px` (`text-sm`/`text-[15px]`) | `1.6` | `400` | `0` |
| **Metadata / Caption** | `Plus Jakarta Sans` | `13px` (`text-[13px]`) | `1.4` | `400`–`500` | `0` |
| **Eyebrow / Table Header** | `Plus Jakarta Sans` | `11px`–`12px` (`text-xs`) | `1.2` | `600` | `+0.06em` (`uppercase`) |
| **Harga, Durasi, KPI** | `Plus Jakarta Sans` | Sesuai konteks + **`tabular-nums`** | `1.2` | `600` | `0` |

---

## 4. Identitas Logo — Joglo Pin (Konsep 01)

* **Komponen:** `frontend/src/components/ui/logo.tsx`
* **Bentuk Visual:** Ikon SVG *monoline* (`strokeWidth="1.75"`, `strokeLinecap="round"`, `strokeLinejoin="round"`) berwarna **Sogan Terracotta (`#9A3412`)** yang menyatukan siluet **atap Joglo** di bagian atas, **lengkungan gerbang terbuka** di tengah, dan **ujung pin lokasi** di bagian bawah.
* **Wordmark:** Teks `JogjaLoka` menggunakan font `Newsreader` (`font-semibold`, warna `#1C1917`, `tracking-tight`).
* **Ukuran Standar:**
  * Navbar Publik: Ikon `28px × 28px` + teks `20px` (`gap-2.5`).
  * Sidebar Internal: Ikon `24px × 24px` + teks `18px` (`gap-2`).
  * Favicon (`app/icon.svg`): Hanya ikon **Joglo Pin** tanpa teks di atas latar `#FAF9F6` atau transparan.

---

## 5. Layout, Grid, Spacing & Radius

### 5.1 Container & Breakpoints
* **Portal Publik (Standar):** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (`1280px`).
* **Halaman Katalog Split-Map (`/destinations`) & Itinerary Workspace (`/itineraries/[id]`):** Full-width (`w-full`) di bawah navbar agar peta memaksimalkan ruang layar desktop, dengan padding horizontal `px-4 lg:px-6`.
* **Workspace Internal (`/staff`, `/management`, `/admin`):** Sidebar tetap `240px` di kiri + area konten kanan dengan padding `p-6 lg:p-8` dan `max-w-6xl`.

### 5.2 Skala Radius (`border-radius`)
* **Tombol, Input, Select, Tabel, Alert:** `rounded-lg` (`8px` / `var(--radius)`).
* **Kartu Destinasi & Bingkai Foto:** `rounded-xl` (`12px`).
* **Badge & Chip Filter:** `rounded-full` (khusus pill status kecil) atau `rounded-md` (`6px` untuk tag fasilitas).
* **Larangan:** Jangan gunakan `rounded-3xl` pada kartu konten agar nuansa editorial tetap tegas.

---

## 6. Spesifikasi Komponen Kunci (`shadcn/ui` & Custom)

### 6.1 Kartu Destinasi (`DestinationCard`)
* **Container:** `bg-white border border-[#E7E5E0] rounded-xl overflow-hidden transition-colors hover:border-[#D6D3CD]` (tanpa efek melompat/zoom berlebihan; cukup transisi halus pada foto `duration-300 group-hover:scale-[1.02]`).
* **Foto:** Rasio tetap `aspect-[16/10]` dengan `object-cover`. Jika `photo_urls` kosong, tampilkan *Editorial Fallback* (latar `#F2EFE9`, ikon `MapPin` tipis `#9C948B`, dan teks nama kategori).
* **Konten (`p-4 space-y-2.5`):**
  1. **Badge (Opsional, maks 1):** Pill kecil (`text-[11px] font-medium px-2.5 py-0.5 rounded-full`), misalnya `Alternatif Sepi` (`bg-[#F0FDF4] text-[#15803D]`) atau `Desa Wisata` (`bg-[#FFF7ED] text-[#9A3412]`).
  2. **Judul:** `text-base font-semibold text-[#1C1917] line-clamp-1`.
  3. **Metadata:** `text-[13px] text-[#6B655E] line-clamp-1` → format `[Alamat singkat] • [Durasi]`.
  4. **Footer Kartu (`pt-2 border-t border-[#F2EFE9] flex items-center justify-between`):** Harga tiket (`text-sm font-semibold tabular-nums text-[#1C1917]`, tampilkan `Gratis` jika `0`) + tombol outline kecil `+ Itinerary` (`h-8 text-xs`).

### 6.2 Status Badge (Workspace Internal & Detail)
Gunakan pola **Outline + Status Dot** (gaya Linear) agar tabel tetap bersih:
* Format: `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border bg-white`
* Titik warna (`w-1.5 h-1.5 rounded-full`):
  * `published` / `verified` / `approved` / `low` / `healthy` → `#15803D`
  * `pending` / `medium` → `#B45309`
  * `draft` / `unverified` / `archived` → `#9C948B`
  * `changes_requested` / `rejected` / `high` / `error` → `#B91C1C`

### 6.3 Peta Interaktif (Leaflet / OpenStreetMap)
* **Tile Layer (Muted Editorial):** Gunakan basemap terang minimalis seperti **CartoDB Positron** (`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`) agar jalanan dan bangunan Yogyakarta terlihat bersih serta tidak bertabrakan dengan pin berwarna **Sogan Terracotta**.
* **Custom Pin:**
  * Pin Normal: Bulatan putih (`border-2 border-[#1C1917]`) atau ikon pin minimalis.
  * Pin Aktif / Hover: Bulatan/Pin **Sogan Terracotta (`#9A3412`)** dengan skala sedikit lebih besar (`scale-110`).
  * Pin Itinerary: Bulatan `#9A3412` berisi angka urutan putih (`1`, `2`, `3`...) dihubungkan *polyline* putus-putus warna `#9A3412` (`opacity: 0.7`, `dashArray: '6, 6'`).

### 6.4 Loading & Empty State
* **Skeleton:** Gunakan komponen `shadcn/ui Skeleton` dengan warna `#F2EFE9` yang meniru proporsi asli kartu destinasi, tabel, atau kartu KPI.
* **Empty State:** Kotak berbingkai putus-putus (`border border-dashed border-[#E7E5E0] bg-white/60 rounded-xl p-10 text-center`), ikon `lucide-react` berukuran `32px` warna `#9C948B`, judul singkat, deskripsi 1 kalimat, dan 1 tombol aksi pemulihan.