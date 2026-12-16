import type {
  Destination,
  DestinationCategory,
  DestinationFilters,
  DestinationListResponse,
  OpeningHoursMap,
  RecommendationResponse,
  TravelPreferences,
} from "@/lib/api";

const DEFAULT_HOURS: OpeningHoursMap = {
  monday: [{ open: "08:00", close: "17:00" }],
  tuesday: [{ open: "08:00", close: "17:00" }],
  wednesday: [{ open: "08:00", close: "17:00" }],
  thursday: [{ open: "08:00", close: "17:00" }],
  friday: [{ open: "08:00", close: "17:00" }],
  saturday: [{ open: "08:00", close: "17:00" }],
  sunday: [{ open: "08:00", close: "17:00" }],
};

export const DEMO_CATEGORIES: DestinationCategory[] = [
  { id: "cat-1", name: "Cagar Budaya", slug: "cagar-budaya" },
  { id: "cat-2", name: "Desa Wisata", slug: "desa-wisata" },
  { id: "cat-3", name: "Museum", slug: "museum" },
  { id: "cat-4", name: "Kuliner & Heritage", slug: "kuliner-heritage" },
];

const CAT_BY_SLUG = new Map(DEMO_CATEGORIES.map((c) => [c.slug, c]));
const pickCats = (slugs: string[]): DestinationCategory[] =>
  slugs.map((s) => CAT_BY_SLUG.get(s)).filter((c): c is DestinationCategory => Boolean(c));

export const DEMO_DESTINATIONS: Destination[] = [
  {
    id: "demo-taman-sari",
    slug: "taman-sari-yogyakarta",
    name: "Taman Sari",
    kind: "attraction",
    summary: "Kompleks pemandian dan taman kerajaan bersejarah peninggalan Kesultanan Yogyakarta.",
    description:
      "Taman Sari dibangun pada abad ke-18 oleh Sri Sultan Hamengkubuwono I. Pengunjung dapat menyusuri kolam Umbul Binangun, lorong bawah tanah Sumur Gumuling, serta lorong-lorong kampung pengrajin batik di sekitarnya.",
    address: "Jl. Tamanan, Patehan, Kraton, Kota Yogyakarta",
    photoUrls: ["/images/taman-sari-yogyakarta.jpg"],
    latitude: -7.8101,
    longitude: 110.3594,
    ticketPriceIdr: 15000,
    visitDurationMinutes: 90,
    openingHours: {
      monday: [{ open: "09:00", close: "15:00" }],
      tuesday: [{ open: "09:00", close: "15:00" }],
      wednesday: [{ open: "09:00", close: "15:00" }],
      thursday: [{ open: "09:00", close: "15:00" }],
      friday: [{ open: "09:00", close: "15:00" }],
      saturday: [{ open: "09:00", close: "15:00" }],
      sunday: [{ open: "09:00", close: "15:00" }],
    },
    facilities: ["Pemandu Lokal", "Toilet", "Mushola", "Pusat Oleh-oleh"],
    accessibilityFeatures: ["Pemandu lokal"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pickCats(["cagar-budaya"]),
  },
  {
    id: "demo-kotagede",
    slug: "kampung-pusaka-kotagede",
    name: "Kampung Pusaka Kotagede",
    kind: "tourism_village",
    summary: "Kawasan bersejarah bekas ibu kota Kerajaan Mataram Islam dengan sentra kerajinan perak.",
    description:
      "Kotagede memadukan arsitektur rumah limasan tradisional, gang-gang tembok kuno, Masjid Gedhe Mataram, serta bengkel pengrajin perak tradisional yang masih aktif hingga kini.",
    address: "Jl. Mondorakan, Prenggan, Kotagede, Kota Yogyakarta",
    photoUrls: ["/images/kampung-pusaka-kotagede.jpg"],
    latitude: -7.8291,
    longitude: 110.3982,
    ticketPriceIdr: 0,
    visitDurationMinutes: 120,
    openingHours: DEFAULT_HOURS,
    facilities: ["Sentra Perak", "Kuliner Kipo", "Parkir", "Mushola"],
    accessibilityFeatures: ["Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pickCats(["desa-wisata", "cagar-budaya", "kuliner-heritage"]),
  },
  {
    id: "demo-prawirotaman",
    slug: "kampung-wisata-prawirotaman",
    name: "Kampung Wisata Prawirotaman",
    kind: "tourism_village",
    summary: "Kampung kreatif dengan galeri seni, penginapan butik, dan kuliner khas Yogyakarta.",
    description:
      "Awalnya dikenal sebagai kampung para pejuang dan pengusaha batik cap, Prawirotaman kini berkembang menjadi kampung wisata ramah pejalan kaki dengan kafe artisan, toko buku independen, dan ruang budaya.",
    address: "Jl. Prawirotaman, Brontokusuman, Mergangsan, Kota Yogyakarta",
    photoUrls: ["/images/kampung-wisata-prawirotaman.jpg"],
    latitude: -7.8191,
    longitude: 110.3712,
    ticketPriceIdr: 0,
    visitDurationMinutes: 120,
    openingHours: {
      ...DEFAULT_HOURS,
      friday: [{ open: "08:00", close: "22:00" }],
      saturday: [{ open: "08:00", close: "22:00" }],
      sunday: [{ open: "08:00", close: "22:00" }],
    },
    facilities: ["Pusat Kuliner", "Galeri Seni", "Wi-Fi Publik", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "medium",
    categories: pickCats(["desa-wisata", "kuliner-heritage"]),
  },
  {
    id: "demo-sonobudoyo",
    slug: "museum-sonobudoyo",
    name: "Museum Sonobudoyo",
    kind: "attraction",
    summary: "Museum sejarah dan kebudayaan Jawa terlengkap di dekat Alun-alun Utara Yogyakarta.",
    description:
      "Museum Sonobudoyo menyimpan koleksi wayang kulit, topeng klasik, keris, batik, hingga arca peninggalan masa Hindu-Buddha, serta rutin menggelar pertunjukan wayang kulit malam hari.",
    address: "Jl. Pangurakan No.6, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/museum-sonobudoyo.jpg"],
    latitude: -7.8023,
    longitude: 110.3642,
    ticketPriceIdr: 10000,
    visitDurationMinutes: 90,
    openingHours: {
      tuesday: [{ open: "08:00", close: "21:00" }],
      wednesday: [{ open: "08:00", close: "21:00" }],
      thursday: [{ open: "08:00", close: "21:00" }],
      friday: [{ open: "08:00", close: "21:00" }],
      saturday: [{ open: "08:00", close: "21:00" }],
      sunday: [{ open: "08:00", close: "21:00" }],
    },
    facilities: ["Ruang Audio Visual", "AC", "Toilet", "Mushola", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Toilet disabilitas"],
    isAlternative: false,
    popularityLevel: "medium",
    categories: pickCats(["museum", "cagar-budaya"]),
  },
  {
    id: "demo-tahunan",
    slug: "kampung-wisata-tahunan",
    name: "Kampung Wisata Tahunan",
    kind: "tourism_village",
    summary: "Kampung wisata edukasi batik tulis dan jamu tradisional di kawasan Umbulharjo.",
    description:
      "Kampung Wisata Tahunan menawarkan pengalaman langsung membatik tulis bersama pengrajin lokal serta mencicipi racikan jamu tradisional dengan suasana kampung yang tenang.",
    address: "Tahunan, Umbulharjo, Kota Yogyakarta",
    photoUrls: ["/images/kampung-wisata-tahunan.jpg"],
    latitude: -7.8075,
    longitude: 110.3886,
    ticketPriceIdr: 25000,
    visitDurationMinutes: 120,
    openingHours: DEFAULT_HOURS,
    facilities: ["Workshop Batik", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pickCats(["desa-wisata"]),
  },
  {
    id: "demo-vredeburg",
    slug: "museum-benteng-vredeburg",
    name: "Benteng Vredeburg",
    kind: "attraction",
    summary: "Benteng kolonial abad ke-18 yang kini menjadi museum diorama sejarah perjuangan nasional.",
    description:
      "Terletak di titik nol kilometer Yogyakarta, Benteng Vredeburg menyajikan diorama interaktif sejarah kemerdekaan Indonesia di dalam bangunan benteng berparit yang terawat rapi.",
    address: "Jl. Margo Mulyo No.6, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/museum-benteng-vredeburg.jpg"],
    latitude: -7.8003,
    longitude: 110.3661,
    ticketPriceIdr: 15000,
    visitDurationMinutes: 90,
    openingHours: {
      tuesday: [{ open: "08:00", close: "20:00" }],
      wednesday: [{ open: "08:00", close: "20:00" }],
      thursday: [{ open: "08:00", close: "20:00" }],
      friday: [{ open: "08:00", close: "20:00" }],
      saturday: [{ open: "08:00", close: "20:00" }],
      sunday: [{ open: "08:00", close: "20:00" }],
    },
    facilities: ["Perpustakaan", "Taman", "Mushola", "Toilet", "Kafe"],
    accessibilityFeatures: ["Jalur kursi roda", "Toilet disabilitas", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pickCats(["museum", "cagar-budaya"]),
  },
  {
    id: "demo-affandi",
    slug: "museum-affandi-yogyakarta",
    name: "Museum Affandi",
    kind: "attraction",
    summary: "Museum seni rupa di tepi Sungai Gajah Wong yang menyimpan karya maestro lukis Affandi.",
    description:
      "Berada di kompleks arsitektur unik berbentuk daun pisang karya Affandi sendiri, museum ini menampilkan ratusan lukisan ekspresionis, studio kerja, serta galeri seniman keluarga.",
    address: "Jl. Laksda Adisucipto No.167, Caturtunggal, Kota Yogyakarta",
    photoUrls: ["/images/museum-affandi-yogyakarta.jpg"],
    latitude: -7.7828,
    longitude: 110.3963,
    ticketPriceIdr: 50000,
    visitDurationMinutes: 75,
    openingHours: {
      monday: [{ open: "09:00", close: "16:00" }],
      tuesday: [{ open: "09:00", close: "16:00" }],
      wednesday: [{ open: "09:00", close: "16:00" }],
      thursday: [{ open: "09:00", close: "16:00" }],
      friday: [{ open: "09:00", close: "16:00" }],
      saturday: [{ open: "09:00", close: "16:00" }],
    },
    facilities: ["Galeri Seni", "Kafe Taman", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pickCats(["museum"]),
  },
  {
    id: "demo-beringharjo",
    slug: "pasar-beringharjo",
    name: "Pasar Beringharjo",
    kind: "attraction",
    summary: "Pasar tradisional tertua di Yogyakarta yang menjadi pusat batik, jamu, dan kuliner heritage.",
    description:
      "Berdiri sejak 1758 di kawasan Malioboro, Pasar Beringharjo menjadi pusat niaga budaya tempat wisatawan berburu kain batik, rempah-rempah, barang antik, dan jajanan pasar tradisional.",
    address: "Jl. Margo Mulyo No.16, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/pasar-beringharjo.jpg"],
    latitude: -7.7988,
    longitude: 110.3659,
    ticketPriceIdr: 0,
    visitDurationMinutes: 90,
    openingHours: DEFAULT_HOURS,
    facilities: ["Pusat Kuliner", "Mushola", "Toilet", "ATM", "Parkir"],
    accessibilityFeatures: ["Pemandu lokal"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pickCats(["kuliner-heritage", "cagar-budaya"]),
  },
  {
    id: "demo-keraton",
    slug: "keraton-yogyakarta",
    name: "Keraton Ngayogyakarta Hadiningrat",
    kind: "attraction",
    summary: "Istana resmi Kesultanan Yogyakarta yang menjadi pusat kebudayaan, tradisi, dan arsitektur Jawa.",
    description:
      "Didirikan oleh Sri Sultan Hamengkubuwono I pada 1755, Keraton Yogyakarta memadukan filosofi kosmologi Jawa dalam tata ruang bangsal, museum batik dan kereta pusaka, serta pertunjukan gamelan dan wayang yang rutin digelar.",
    address: "Jl. Rotowijayan Blok No.1, Panembahan, Kraton, Kota Yogyakarta",
    photoUrls: ["/images/keraton-yogyakarta.jpg"],
    latitude: -7.8053,
    longitude: 110.3642,
    ticketPriceIdr: 15000,
    visitDurationMinutes: 120,
    openingHours: {
      tuesday: [{ open: "08:30", close: "14:30" }],
      wednesday: [{ open: "08:30", close: "14:30" }],
      thursday: [{ open: "08:30", close: "14:30" }],
      friday: [{ open: "08:30", close: "14:30" }],
      saturday: [{ open: "08:30", close: "14:30" }],
      sunday: [{ open: "08:30", close: "14:30" }],
    },
    facilities: ["Pemandu Lokal", "Museum", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pickCats(["cagar-budaya", "museum"]),
  },
  {
    id: "demo-kauman",
    slug: "masjid-gedhe-kauman",
    name: "Masjid Gedhe Kauman",
    kind: "attraction",
    summary: "Masjid Agung Kesultanan Yogyakarta berarsitektur tajug tumpang tiga yang berdiri sejak 1773.",
    description:
      "Terletak di sisi barat Alun-alun Utara, Masjid Gedhe Kauman merupakan simbol harmonisasi budaya Jawa dan Islam dengan serambi luas, kolam pawestren, serta tradisi Sekaten tahunan di halamannya.",
    address: "Alun-alun Keraton, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/masjid-gedhe-kauman.jpg"],
    latitude: -7.8041,
    longitude: 110.3623,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: DEFAULT_HOURS,
    facilities: ["Tempat Wudhu", "Perpustakaan", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pickCats(["cagar-budaya"]),
  },
  {
    id: "demo-taman-pintar",
    slug: "taman-pintar-yogyakarta",
    name: "Taman Pintar Yogyakarta",
    kind: "attraction",
    summary: "Pusat sains interaktif, zona peraga edukasi, dan planetarium untuk keluarga dan pelajar.",
    description:
      "Berada di kawasan strategis dekat Titik Nol Kilometer, Taman Pintar menghadirkan Gedung Oval dan Kotak berisi puluhan alat peraga fisika, zona dinosaurus, lokakarya membatik anak, serta pertunjukan langit di Planetarium.",
    address: "Jl. Panembahan Senopati No.1-3, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/taman-pintar-yogyakarta.jpg"],
    latitude: -7.8007,
    longitude: 110.3676,
    ticketPriceIdr: 24000,
    visitDurationMinutes: 120,
    openingHours: {
      monday: [{ open: "08:30", close: "16:00" }],
      tuesday: [{ open: "08:30", close: "16:00" }],
      wednesday: [{ open: "08:30", close: "16:00" }],
      thursday: [{ open: "08:30", close: "16:00" }],
      friday: [{ open: "08:30", close: "16:00" }],
      saturday: [{ open: "08:30", close: "16:00" }],
      sunday: [{ open: "08:30", close: "16:00" }],
    },
    facilities: ["Planetarium", "Zona Anak", "Kantin", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Toilet disabilitas", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "medium",
    categories: pickCats(["museum"]),
  },
  {
    id: "demo-malioboro",
    slug: "kawasan-malioboro",
    name: "Kawasan Malioboro",
    kind: "attraction",
    summary: "Koridor pedestrian ikonik sumbu filosofis Yogyakarta dengan kuliner malam, andong, dan sentra batik.",
    description:
      "Membentang dari Stasiun Tugu hingga Titik Nol Kilometer, Malioboro menawarkan suasana kota yang hidup dari pagi hingga malam dengan teras kuliner, seniman jalanan, deretan becak serta andong, dan toko oleh-oleh khas Jogja.",
    address: "Jl. Malioboro, Sosromenduran, Gedongtengen, Kota Yogyakarta",
    photoUrls: ["/images/jalan-malioboro.jpg"],
    latitude: -7.7926,
    longitude: 110.3658,
    ticketPriceIdr: 0,
    visitDurationMinutes: 120,
    openingHours: {
      monday: [{ open: "06:00", close: "23:00" }],
      tuesday: [{ open: "06:00", close: "23:00" }],
      wednesday: [{ open: "06:00", close: "23:00" }],
      thursday: [{ open: "06:00", close: "23:00" }],
      friday: [{ open: "06:00", close: "23:00" }],
      saturday: [{ open: "06:00", close: "23:00" }],
      sunday: [{ open: "06:00", close: "23:00" }],
    },
    facilities: ["Jalur Pedestrian", "Teras Malioboro", "ATM", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pickCats(["kuliner-heritage", "cagar-budaya"]),
  },
];

export function demoListDestinations(filters: DestinationFilters = {}): DestinationListResponse {
  const q = filters.q?.trim().toLowerCase();
  const loc = filters.location?.trim().toLowerCase();
  const fac = filters.facility?.trim().toLowerCase();
  const acc = filters.accessibility?.trim().toLowerCase();

  const filtered = DEMO_DESTINATIONS.filter((d) => {
    if (q) {
      const hay = `${d.name} ${d.summary ?? ""} ${d.description ?? ""} ${d.address ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.category && !d.categories.some((c) => c.slug === filters.category)) return false;
    if (filters.kind && d.kind !== filters.kind) return false;
    if (loc && !(d.address ?? "").toLowerCase().includes(loc)) return false;
    if (filters.minPrice !== undefined && (d.ticketPriceIdr ?? 0) < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && (d.ticketPriceIdr ?? 0) > filters.maxPrice) return false;
    if (fac && !d.facilities.some((f) => f.toLowerCase().includes(fac))) return false;
    if (acc && !d.accessibilityFeatures.some((a) => a.toLowerCase().includes(acc))) return false;
    return true;
  });

  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.max(1, filters.limit ?? 24);
  const start = (page - 1) * limit;
  return {
    items: filtered.slice(start, start + limit),
    page,
    limit,
    total: filtered.length,
  };
}

export function demoGetDestinationBySlug(slug: string): Destination | null {
  return DEMO_DESTINATIONS.find((d) => d.slug === slug) ?? null;
}

export function demoRecommend(prefs: TravelPreferences): RecommendationResponse {
  const scored = DEMO_DESTINATIONS.map((dest) => {
    let score = 40;
    const reasons: string[] = [];

    const matchedCats = dest.categories.filter((c) => prefs.interests.includes(c.slug));
    if (matchedCats.length > 0) {
      score += matchedCats.length * 25;
      reasons.push(`Sesuai minat ${matchedCats.map((c) => c.name).join(" & ")}`);
    }

    const price = dest.ticketPriceIdr ?? 0;
    if (price <= prefs.maxBudgetIdr) {
      score += price === 0 ? 18 : 12;
      reasons.push(price === 0 ? "Tiket masuk gratis" : "Masuk dalam batas anggaran");
    } else {
      score -= 25;
    }

    const duration = dest.visitDurationMinutes ?? 90;
    if (duration <= prefs.maxDurationMinutes) {
      score += 12;
      reasons.push(`Durasi kunjungan pas (${duration} menit)`);
    } else {
      score -= 15;
    }

    if (prefs.accessibilityRequirements.length > 0) {
      const matchedAcc = prefs.accessibilityRequirements.filter((req) =>
        dest.accessibilityFeatures.some((f) => f.toLowerCase().includes(req.toLowerCase()))
      );
      if (matchedAcc.length > 0) {
        score += matchedAcc.length * 15;
        reasons.push(`Tersedia ${matchedAcc[0]}`);
      }
    }

    if (dest.isAlternative) {
      score += 10;
      reasons.push("Alternatif tenang jauh dari keramaian");
    }

    return {
      destination: dest,
      score: Math.max(10, Math.min(100, score)),
      reasons: reasons.length > 0 ? reasons : ["Destinasi terverifikasi Kota Yogyakarta"],
    };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, prefs.limit ?? 6);

  return {
    preferences: prefs,
    count: scored.length,
    recommendations: scored,
  };
}
