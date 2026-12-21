const BASE_URL = "http://localhost:3001/api/v1";

const DEFAULT_HOURS = {
  monday: [{ open: "08:00", close: "17:00" }],
  tuesday: [{ open: "08:00", close: "17:00" }],
  wednesday: [{ open: "08:00", close: "17:00" }],
  thursday: [{ open: "08:00", close: "17:00" }],
  friday: [{ open: "08:00", close: "17:00" }],
  saturday: [{ open: "08:00", close: "17:00" }],
  sunday: [{ open: "08:00", close: "17:00" }],
};

const CATEGORIES = [
  { name: "Cagar Budaya", slug: "cagar-budaya" },
  { name: "Desa Wisata", slug: "desa-wisata" },
  { name: "Museum", slug: "museum" },
  { name: "Kuliner & Heritage", slug: "kuliner-heritage" },
];

const DESTINATIONS = [
  {
    slug: "taman-sari-yogyakarta",
    name: "Taman Sari",
    kind: "attraction",
    summary: "Kompleks pemandian dan taman kerajaan bersejarah peninggalan Kesultanan Yogyakarta.",
    description:
      "Taman Sari dibangun pada abad ke-18 oleh Sri Sultan Hamengkubuwono I. Pengunjung dapat menyusuri kolam Umbul Binangun, lorong bawah tanah Sumur Gumuling, serta lorong-lorong kampung pengrajin batik di sekitarnya.",
    address: "Jl. Tamanan, Patehan, Kraton, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/taman-sari-yogyakarta.jpg"],
    latitude: -7.8101,
    longitude: 110.3594,
    ticketPriceIdr: 15000,
    visitDurationMinutes: 90,
    openingHours: {
      ...DEFAULT_HOURS,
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
    categories: ["cagar-budaya"],
  },
  {
    slug: "kampung-pusaka-kotagede",
    name: "Kampung Pusaka Kotagede",
    kind: "tourism_village",
    summary: "Kawasan bersejarah bekas ibu kota Kerajaan Mataram Islam dengan sentra kerajinan perak.",
    description:
      "Kotagede memadukan arsitektur rumah limasan tradisional, gang-gang tembok kuno, Masjid Gedhe Mataram, serta bengkel pengrajin perak tradisional yang masih aktif hingga kini.",
    address: "Jl. Mondorakan, Prenggan, Kotagede, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/kampung-pusaka-kotagede.jpg"],
    latitude: -7.8291,
    longitude: 110.3982,
    ticketPriceIdr: 0,
    visitDurationMinutes: 120,
    openingHours: DEFAULT_HOURS,
    facilities: ["Sentra Perak", "Kuliner Kipo", "Parkir", "Mushola"],
    accessibilityFeatures: ["Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: ["desa-wisata", "cagar-budaya", "kuliner-heritage"],
  },
  {
    slug: "kampung-wisata-prawirotaman",
    name: "Kampung Wisata Prawirotaman",
    kind: "tourism_village",
    summary: "Kampung kreatif dengan galeri seni, penginapan butik, dan kuliner khas Yogyakarta.",
    description:
      "Awalnya dikenal sebagai kampung para pejuang dan pengusaha batik cap, Prawirotaman kini berkembang menjadi kampung wisata ramah pejalan kaki dengan kafe artisan, toko buku independen, dan ruang budaya.",
    address: "Jl. Prawirotaman, Brontokusuman, Mergangsan, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/kampung-wisata-prawirotaman.jpg"],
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
    categories: ["desa-wisata", "kuliner-heritage"],
  },
  {
    slug: "museum-sonobudoyo",
    name: "Museum Sonobudoyo",
    kind: "attraction",
    summary: "Museum sejarah dan kebudayaan Jawa terlengkap di dekat Alun-alun Utara Yogyakarta.",
    description:
      "Museum Sonobudoyo menyimpan koleksi wayang kulit, topeng klasik, keris, batik, hingga arca peninggalan masa Hindu-Buddha, serta rutin menggelar pertunjukan wayang kulit malam hari.",
    address: "Jl. Pangurakan No.6, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/museum-sonobudoyo.jpg"],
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
    categories: ["museum", "cagar-budaya"],
  },
  {
    slug: "kampung-wisata-tahunan",
    name: "Kampung Wisata Tahunan",
    kind: "tourism_village",
    summary: "Kampung wisata edukasi batik tulis dan jamu tradisional di kawasan Umbulharjo.",
    description:
      "Kampung Wisata Tahunan menawarkan pengalaman langsung membatik tulis bersama pengrajin lokal serta mencicipi racikan jamu tradisional dengan suasana kampung yang tenang.",
    address: "Tahunan, Umbulharjo, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/kampung-wisata-tahunan.jpg"],
    latitude: -7.8075,
    longitude: 110.3886,
    ticketPriceIdr: 25000,
    visitDurationMinutes: 120,
    openingHours: DEFAULT_HOURS,
    facilities: ["Workshop Batik", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: ["desa-wisata"],
  },
  {
    slug: "museum-benteng-vredeburg",
    name: "Benteng Vredeburg",
    kind: "attraction",
    summary: "Benteng kolonial abad ke-18 yang kini menjadi museum diorama sejarah perjuangan nasional.",
    description:
      "Terletak di titik nol kilometer Yogyakarta, Benteng Vredeburg menyajikan diorama interaktif sejarah kemerdekaan Indonesia di dalam bangunan benteng berparit yang terawat rapi.",
    address: "Jl. Margo Mulyo No.6, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/museum-benteng-vredeburg.jpg"],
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
    categories: ["museum", "cagar-budaya"],
  },
  {
    slug: "museum-affandi-yogyakarta",
    name: "Museum Affandi",
    kind: "attraction",
    summary: "Museum seni rupa di tepi Sungai Gajah Wong yang menyimpan karya maestro lukis Affandi.",
    description:
      "Berada di kompleks arsitektur unik berbentuk daun pisang karya Affandi sendiri, museum ini menampilkan ratusan lukisan ekspresionis, studio kerja, serta galeri seniman keluarga.",
    address: "Jl. Laksda Adisucipto No.167, Caturtunggal, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/museum-affandi-yogyakarta.jpg"],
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
    categories: ["museum"],
  },
  {
    slug: "pasar-beringharjo",
    name: "Pasar Beringharjo",
    kind: "attraction",
    summary: "Pasar tradisional tertua di Yogyakarta yang menjadi pusat batik, jamu, dan kuliner heritage.",
    description:
      "Berdiri sejak 1758 di kawasan Malioboro, Pasar Beringharjo menjadi pusat niaga budaya tempat wisatawan berburu kain batik, rempah-rempah, barang antik, dan jajanan pasar tradisional.",
    address: "Jl. Margo Mulyo No.16, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/pasar-beringharjo.jpg"],
    latitude: -7.7988,
    longitude: 110.3659,
    ticketPriceIdr: 0,
    visitDurationMinutes: 90,
    openingHours: DEFAULT_HOURS,
    facilities: ["Pusat Kuliner", "Mushola", "Toilet", "ATM", "Parkir"],
    accessibilityFeatures: ["Pemandu lokal"],
    isAlternative: false,
    popularityLevel: "high",
    categories: ["kuliner-heritage", "cagar-budaya"],
  },
  {
    slug: "keraton-yogyakarta",
    name: "Keraton Ngayogyakarta Hadiningrat",
    kind: "attraction",
    summary: "Istana resmi Kesultanan Yogyakarta yang menjadi pusat kebudayaan, tradisi, dan arsitektur Jawa.",
    description:
      "Didirikan oleh Sri Sultan Hamengkubuwono I pada 1755, Keraton Yogyakarta memadukan filosofi kosmologi Jawa dalam tata ruang bangsal, museum batik dan kereta pusaka, serta pertunjukan gamelan dan wayang yang rutin digelar.",
    address: "Jl. Rotowijayan Blok No.1, Panembahan, Kraton, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/keraton-yogyakarta.jpg"],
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
    categories: ["cagar-budaya", "museum"],
  },
  {
    slug: "masjid-gedhe-kauman",
    name: "Masjid Gedhe Kauman",
    kind: "attraction",
    summary: "Masjid Agung Kesultanan Yogyakarta berarsitektur tajug tumpang tiga yang berdiri sejak 1773.",
    description:
      "Terletak di sisi barat Alun-alun Utara, Masjid Gedhe Kauman merupakan simbol harmonisasi budaya Jawa dan Islam dengan serambi luas, kolam pawestren, serta tradisi Sekaten tahunan di halamannya.",
    address: "Alun-alun Keraton, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/masjid-gedhe-kauman.jpg"],
    latitude: -7.8041,
    longitude: 110.3623,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: DEFAULT_HOURS,
    facilities: ["Tempat Wudhu", "Perpustakaan", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: ["cagar-budaya"],
  },
  {
    slug: "taman-pintar-yogyakarta",
    name: "Taman Pintar Yogyakarta",
    kind: "attraction",
    summary: "Pusat sains interaktif, zona peraga edukasi, dan planetarium untuk keluarga dan pelajar.",
    description:
      "Berada di kawasan strategis dekat Titik Nol Kilometer, Taman Pintar menghadirkan Gedung Oval dan Kotak berisi puluhan alat peraga fisika, zona dinosaurus, lokakarya membatik anak, serta pertunjukan langit di Planetarium.",
    address: "Jl. Panembahan Senopati No.1-3, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/taman-pintar-yogyakarta.jpg"],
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
    categories: ["museum"],
  },
  {
    slug: "kawasan-malioboro",
    name: "Kawasan Malioboro",
    kind: "attraction",
    summary: "Koridor pedestrian ikonik sumbu filosofis Yogyakarta dengan kuliner malam, andong, dan sentra batik.",
    description:
      "Membentang dari Stasiun Tugu hingga Titik Nol Kilometer, Malioboro menawarkan suasana kota yang hidup dari pagi hingga malam dengan teras kuliner, seniman jalanan, deretan becak serta andong, dan toko oleh-oleh khas Jogja.",
    address: "Jl. Malioboro, Sosromenduran, Gedongtengen, Kota Yogyakarta",
    photoUrls: ["http://localhost:3000/images/jalan-malioboro.jpg"],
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
    categories: ["kuliner-heritage", "cagar-budaya"],
  },
];

async function run() {
  console.log("1. Login sebagai System Admin...");
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@jogjawisata.local",
      password: "AdminJogja2026!",
    }),
  });

  if (!loginRes.ok) {
    const errText = await loginRes.text();
    throw new Error(`Login gagal (${loginRes.status}): ${errText}`);
  }

  const setCookie = loginRes.headers.get("set-cookie");
  if (!setCookie) {
    throw new Error("Cookie sesi tidak diterima dari backend.");
  }
  const sessionCookie = setCookie.split(";")[0];
  console.log("   Login berhasil.");

  const authHeaders = {
    "Content-Type": "application/json",
    Cookie: sessionCookie,
  };

  console.log("2. Menambahkan kategori...");
  for (const cat of CATEGORIES) {
    const res = await fetch(`${BASE_URL}/categories`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(cat),
    });
    if (res.status === 201) {
      console.log(`   + Kategori dibuat: ${cat.name}`);
    } else if (res.status === 409) {
      console.log(`   = Kategori sudah ada: ${cat.name}`);
    } else {
      console.warn(`   ! Gagal kategori ${cat.name}: ${res.status} ${await res.text()}`);
    }
  }

  console.log("3. Menambahkan / memperbarui 8 destinasi Kota Yogyakarta...");
  const existingRes = await fetch(`${BASE_URL}/staff/destinations`, {
    headers: { Cookie: sessionCookie },
  });
  const existingData = existingRes.ok ? await existingRes.json() : { items: [] };
  const slugToId = new Map(
    (existingData.items || []).map((item) => [item.slug, item.id])
  );

  for (const dest of DESTINATIONS) {
    const existingId = slugToId.get(dest.slug);
    if (existingId) {
      const putRes = await fetch(`${BASE_URL}/staff/destinations/${existingId}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify(dest),
      });
      if (putRes.ok) {
        console.log(`   ~ Destinasi diperbarui (foto & metadata): ${dest.name}`);
      } else {
        console.warn(`   ! Gagal update ${dest.name}: ${putRes.status} ${await putRes.text()}`);
      }
      continue;
    }

    const res = await fetch(`${BASE_URL}/staff/destinations`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(dest),
    });
    if (res.status === 201) {
      console.log(`   + Destinasi dibuat (published & verified): ${dest.name}`);
    } else {
      console.warn(`   ! Gagal destinasi ${dest.name}: ${res.status} ${await res.text()}`);
    }
  }

  console.log("Selesai seeding data demo.");
}

run().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
