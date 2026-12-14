/**
 * Data etalase statis untuk beranda. Dipakai agar hero, galeri pusaka, dan
 * kategori tetap tampil hidup meskipun backend belum berjalan / katalog kosong.
 * Slug & foto selaras dengan scripts/seed-demo.mjs.
 */

export type Tone = "sogan" | "nila" | "gadung" | "kunyit" | "keraton";

export const TONES: Record<Tone, { label: string; solid: string; soft: string; glow: string; ink: string }> = {
  sogan: { label: "Sogan", solid: "#9A3412", soft: "#FFF1E6", glow: "#EA7A3B", ink: "#3B1406" },
  nila: { label: "Nila", solid: "#27408B", soft: "#EBF0FB", glow: "#6F8FE6", ink: "#0F1A3D" },
  gadung: { label: "Gadung", solid: "#4D6B1F", soft: "#EEF5E2", glow: "#9CC25A", ink: "#1C2809" },
  kunyit: { label: "Kunyit", solid: "#A15C07", soft: "#FCF2DC", glow: "#F0B44C", ink: "#3A2203" },
  keraton: { label: "Keraton", solid: "#8E1B3A", soft: "#FBEAF0", glow: "#E0607E", ink: "#350815" },
};

export const PALETTE_ORDER: Tone[] = ["sogan", "nila", "gadung", "kunyit", "keraton"];

export interface ShowcaseItem {
  slug: string;
  name: string;
  area: string;
  image: string;
  tagline: string;
  tone: Tone;
  price: string;
  label: string;
}

export const SHOWCASE: ShowcaseItem[] = [
  {
    slug: "taman-sari-yogyakarta",
    name: "Taman Sari",
    area: "Kraton",
    image: "/images/taman-sari-yogyakarta.jpg",
    tagline: "Istana air para sultan, lorong bawah tanah, dan kolam pemandian kerajaan.",
    tone: "sogan",
    price: "Rp15.000",
    label: "Cagar Budaya",
  },
  {
    slug: "kampung-pusaka-kotagede",
    name: "Kotagede",
    area: "Kotagede",
    image: "/images/kampung-pusaka-kotagede.jpg",
    tagline: "Bekas ibu kota Mataram Islam dengan gang sempit dan perak tempa tangan.",
    tone: "kunyit",
    price: "Gratis",
    label: "Desa Wisata",
  },
  {
    slug: "museum-sonobudoyo",
    name: "Sonobudoyo",
    area: "Gondomanan",
    image: "/images/museum-sonobudoyo.jpg",
    tagline: "Koleksi wayang, keris, dan topeng Jawa terlengkap kedua di Indonesia.",
    tone: "nila",
    price: "Rp10.000",
    label: "Museum",
  },
  {
    slug: "kampung-wisata-prawirotaman",
    name: "Prawirotaman",
    area: "Mergangsan",
    image: "/images/kampung-wisata-prawirotaman.jpg",
    tagline: "Kampung kosmopolitan: mural, kafe, dan ruang seni di balik rumah joglo.",
    tone: "gadung",
    price: "Gratis",
    label: "Alternatif Sepi",
  },
  {
    slug: "museum-benteng-vredeburg",
    name: "Vredeburg",
    area: "Gondomanan",
    image: "/images/museum-benteng-vredeburg.jpg",
    tagline: "Benteng kolonial 1760 yang kini merekam jejak perjuangan kemerdekaan.",
    tone: "keraton",
    price: "Rp15.000",
    label: "Museum",
  },
  {
    slug: "pasar-beringharjo",
    name: "Beringharjo",
    area: "Malioboro",
    image: "/images/pasar-beringharjo.jpg",
    tagline: "Pasar tertua Yogyakarta: batik, jamu, dan jajanan pasar sejak 1758.",
    tone: "kunyit",
    price: "Gratis",
    label: "Kuliner & Heritage",
  },
  {
    slug: "museum-affandi-yogyakarta",
    name: "Affandi",
    area: "Gondokusuman",
    image: "/images/museum-affandi-yogyakarta.jpg",
    tagline: "Rumah sekaligus galeri sang maestro ekspresionis di tepi Kali Gajah Wong.",
    tone: "nila",
    price: "Rp50.000",
    label: "Alternatif Sepi",
  },
  {
    slug: "kampung-wisata-tahunan",
    name: "Tahunan",
    area: "Umbulharjo",
    image: "/images/kampung-wisata-tahunan.jpg",
    tagline: "Kampung perajin dengan lokakarya batik dan kuliner rumahan khas warga.",
    tone: "gadung",
    price: "Rp25.000",
    label: "Desa Wisata",
  },
];

export const FALLBACK_CATEGORIES = [
  { name: "Cagar Budaya", slug: "cagar-budaya" },
  { name: "Desa Wisata", slug: "desa-wisata" },
  { name: "Museum", slug: "museum" },
  { name: "Kuliner & Heritage", slug: "kuliner-heritage" },
];
