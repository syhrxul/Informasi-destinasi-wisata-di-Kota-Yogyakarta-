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
    tagline: "Istana air Kesultanan Yogyakarta dengan kolam Umbul Binangun dan gerbang pusaka abad ke-18.",
    tone: "sogan",
    price: "Rp15.000",
    label: "Cagar Budaya",
  },
  {
    slug: "kampung-pusaka-kotagede",
    name: "Kotagede",
    area: "Kotagede",
    image: "/images/kampung-pusaka-kotagede.jpg",
    tagline: "Kawasan pusaka bekas ibu kota Mataram Islam dengan gapura batu kuno, abdi dalem, dan sentra perak.",
    tone: "kunyit",
    price: "Gratis",
    label: "Desa Wisata",
  },
  {
    slug: "museum-sonobudoyo",
    name: "Sonobudoyo",
    area: "Gondomanan",
    image: "/images/museum-sonobudoyo.jpg",
    tagline: "Museum budaya Jawa berarsitektur Joglo dengan koleksi wayang, keris, dan topeng klasik.",
    tone: "nila",
    price: "Rp10.000",
    label: "Museum",
  },
  {
    slug: "kampung-wisata-prawirotaman",
    name: "Prawirotaman",
    area: "Mergangsan",
    image: "/images/kampung-wisata-prawirotaman.jpg",
    tagline: "Koridor kampung wisata kreatif dengan mural jalanan, penginapan butik, dan kafe artisan.",
    tone: "gadung",
    price: "Gratis",
    label: "Alternatif Sepi",
  },
  {
    slug: "museum-benteng-vredeburg",
    name: "Vredeburg",
    area: "Gondomanan",
    image: "/images/museum-benteng-vredeburg.jpg",
    tagline: "Benteng kolonial berparit di Titik Nol Kilometer yang kini menjadi museum diorama perjuangan.",
    tone: "keraton",
    price: "Rp15.000",
    label: "Museum",
  },
  {
    slug: "pasar-beringharjo",
    name: "Beringharjo",
    area: "Malioboro",
    image: "/images/pasar-beringharjo.jpg",
    tagline: "Pasar tradisional tertua sejak 1758 dengan gerbang kolonial ikonik, pusat batik, dan jamu.",
    tone: "kunyit",
    price: "Gratis",
    label: "Kuliner & Pusaka",
  },
  {
    slug: "museum-affandi-yogyakarta",
    name: "Affandi",
    area: "Gondokusuman",
    image: "/images/museum-affandi-yogyakarta.jpg",
    tagline: "Galeri sang maestro lukis ekspresionis di tepi Kali Gajah Wong, termasuk mobil klasik Galant GTO miliknya.",
    tone: "nila",
    price: "Rp50.000",
    label: "Alternatif Sepi",
  },
  {
    slug: "kampung-wisata-tahunan",
    name: "Tahunan",
    area: "Umbulharjo",
    image: "/images/kampung-wisata-tahunan.jpg",
    tagline: "Kampung wisata edukasi batik tulis klasik dan jamu tradisional di kawasan tenang Umbulharjo.",
    tone: "gadung",
    price: "Rp25.000",
    label: "Desa Wisata",
  },
  {
    slug: "keraton-yogyakarta",
    name: "Keraton Yogyakarta",
    area: "Kraton",
    image: "/images/keraton-yogyakarta.jpg",
    tagline: "Istana resmi Kesultanan Ngayogyakarta Hadiningrat dengan arsitektur Jawa klasik dan koleksi pusaka.",
    tone: "keraton",
    price: "Rp15.000",
    label: "Cagar Budaya",
  },
  {
    slug: "masjid-gedhe-kauman",
    name: "Masjid Gedhe Kauman",
    area: "Gondomanan",
    image: "/images/masjid-gedhe-kauman.jpg",
    tagline: "Masjid Agung Kesultanan berarsitektur tajug tumpang tiga sejak 1773 di sisi barat Alun-alun Utara.",
    tone: "gadung",
    price: "Gratis",
    label: "Cagar Budaya",
  },
  {
    slug: "taman-pintar",
    name: "Taman Pintar",
    area: "Gondomanan",
    image: "/images/taman-pintar-yogyakarta.jpg",
    tagline: "Wahana sains interaktif dan planetarium ramah keluarga di jantung Kota Yogyakarta.",
    tone: "nila",
    price: "Rp24.000",
    label: "Museum",
  },
  {
    slug: "malioboro",
    name: "Kawasan Malioboro",
    area: "Gedongtengen",
    image: "/images/jalan-malioboro.jpg",
    tagline: "Koridor pedestrian ikonik Yogyakarta dengan andong, kuliner malam lesehan, dan sentra batik.",
    tone: "sogan",
    price: "Gratis",
    label: "Kuliner & Pusaka",
  },
  {
    slug: "tugu-yogyakarta",
    name: "Tugu Pal Putih",
    area: "Jetis",
    image: "/images/tugu-yogyakarta.jpg",
    tagline: "Tengara ikonik persatuan Yogyakarta sekaligus titik utara Sumbu Filosofis Warisan Dunia UNESCO.",
    tone: "sogan",
    price: "Gratis",
    label: "Cagar Budaya",
  },
  {
    slug: "situs-warungboto",
    name: "Situs Warungboto",
    area: "Umbulharjo",
    image: "/images/situs-warungboto.jpg",
    tagline: "Pesanggrahan dan pemandian kerajaan abad ke-18 dengan lorong lengkung bata kuno yang tenang.",
    tone: "gadung",
    price: "Gratis",
    label: "Alternatif Sepi",
  },
  {
    slug: "pura-pakualaman",
    name: "Pura Pakualaman",
    area: "Pakualaman",
    image: "/images/pura-pakualaman.jpg",
    tagline: "Istana Kadipaten Pakualaman sejak 1813 dengan Regol Danawara, pendopo klasik, dan museum pusaka.",
    tone: "keraton",
    price: "Rp10.000",
    label: "Cagar Budaya",
  },
  {
    slug: "gedung-agung",
    name: "Gedung Agung",
    area: "Gondomanan",
    image: "/images/gedung-agung.jpg",
    tagline: "Istana Kepresidenan berarsitektur neoklasik di tepi Titik Nol yang menjadi saksi ibu kota Republik.",
    tone: "nila",
    price: "Gratis",
    label: "Cagar Budaya",
  },
  {
    slug: "sentra-gudeg-wijilan",
    name: "Gudeg Wijilan",
    area: "Kraton",
    image: "/images/kuliner-gudeg-wijilan.jpg",
    tagline: "Koridor kuliner gudeg kering legendaris di timur Alun-Alun Utara dengan krecek pedas dan gudeg kendil sejak 1950-an.",
    tone: "kunyit",
    price: "Kuliner",
    label: "Kuliner & Pusaka",
  },
  {
    slug: "angkringan-kopi-joss-lik-man",
    name: "Kopi Joss Lik Man",
    area: "Gedongtengen",
    image: "/images/kuliner-kopi-joss.jpg",
    tagline: "Pelopor Kopi Joss berbara arang panas dan angkringan malam lesehan ikonik dekat Stasiun Tugu sejak 1968.",
    tone: "sogan",
    price: "Kuliner",
    label: "Kuliner & Pusaka",
  },
];

export const FALLBACK_CATEGORIES = [
  { name: "Cagar Budaya", slug: "cagar-budaya" },
  { name: "Desa Wisata", slug: "desa-wisata" },
  { name: "Museum", slug: "museum" },
  { name: "Kuliner & Pusaka", slug: "kuliner-heritage" },
];
