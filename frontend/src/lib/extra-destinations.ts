import type {
  Destination,
  DestinationCategory,
  DestinationFilters,
  DestinationListResponse,
  DestinationRecommendation,
  ItineraryStop,
  OpeningHoursMap,
  TravelPreferences,
} from "@/lib/api";

const DAILY_HOURS: OpeningHoursMap = {
  monday: [{ open: "08:00", close: "17:00" }],
  tuesday: [{ open: "08:00", close: "17:00" }],
  wednesday: [{ open: "08:00", close: "17:00" }],
  thursday: [{ open: "08:00", close: "17:00" }],
  friday: [{ open: "08:00", close: "17:00" }],
  saturday: [{ open: "08:00", close: "17:00" }],
  sunday: [{ open: "08:00", close: "17:00" }],
};

const OPEN_24H: OpeningHoursMap = {
  monday: [{ open: "00:00", close: "23:59" }],
  tuesday: [{ open: "00:00", close: "23:59" }],
  wednesday: [{ open: "00:00", close: "23:59" }],
  thursday: [{ open: "00:00", close: "23:59" }],
  friday: [{ open: "00:00", close: "23:59" }],
  saturday: [{ open: "00:00", close: "23:59" }],
  sunday: [{ open: "00:00", close: "23:59" }],
};

const CATS: Record<string, DestinationCategory> = {
  "cagar-budaya": { id: "cat-cagar-budaya", slug: "cagar-budaya", name: "Cagar Budaya" },
  "desa-wisata": { id: "cat-desa-wisata", slug: "desa-wisata", name: "Desa Wisata" },
  museum: { id: "cat-museum", slug: "museum", name: "Museum" },
  "kuliner-heritage": { id: "cat-kuliner", slug: "kuliner-heritage", name: "Kuliner & Heritage" },
};

const pick = (slugs: string[]): DestinationCategory[] =>
  slugs.map((s) => CATS[s]).filter(Boolean);

/**
 * 10 Destinasi Kurasi Tambahan Kota Yogyakarta (koordinat, jam buka, & tarif asli).
 * Digabung aman di lapisan frontend tanpa menyentuh backend, dengan ID berawalan "curated-".
 */
export const CURATED_EXTRA_DESTINATIONS: Destination[] = [
  {
    id: "curated-tugu-yogyakarta",
    slug: "tugu-yogyakarta",
    name: "Tugu Pal Putih (Tugu Yogyakarta)",
    kind: "attraction",
    summary: "Tengara ikonik Kota Yogyakarta sekaligus titik utara Sumbu Filosofis Warisan Dunia UNESCO.",
    description:
      "Dibangun pertama kali pada 1755 oleh Sri Sultan Hamengkubuwono I sebagai Tugu Golong-Gilig dan dipugar menjadi Tugu Pal Putih pada 1889. Tugu Yogyakarta menjadi simbol persatuan rakyat dan pemimpin serta gerbang menuju kawasan Malioboro dan Keraton.",
    address: "Jl. Jenderal Sudirman, Gowongan, Jetis, Kota Yogyakarta",
    photoUrls: ["/images/tugu-yogyakarta.jpg"],
    latitude: -7.7829,
    longitude: 110.367,
    ticketPriceIdr: 0,
    visitDurationMinutes: 45,
    openingHours: OPEN_24H,
    facilities: ["Jalur Pedestrian", "Area Foto", "Angkringan Sekitar", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["cagar-budaya"]),
  },
  {
    id: "curated-titik-nol-kilometer",
    slug: "titik-nol-kilometer",
    name: "Titik Nol Kilometer Yogyakarta",
    kind: "attraction",
    summary: "Simpang bersejarah yang dikelilingi bangunan kolonial ikonik seperti Kantor Pos Besar dan Bank BNI 1946.",
    description:
      "Titik Nol Kilometer merupakan ruang publik terbuka paling hidup di ujung selatan Malioboro. Selain menjadi lokasi berkumpul seniman lokal pada sore hingga malam hari, kawasan ini diapit deretan cagar budaya bergaya Indis abad ke-19 hingga awal abad ke-20.",
    address: "Jl. Pangurakan No.1, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/titik-nol-kilometer.jpg"],
    latitude: -7.8014,
    longitude: 110.3648,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: OPEN_24H,
    facilities: ["Pedestrian Luas", "Bangku Taman", "Area Pertunjukan", "Toilet Umum"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["cagar-budaya", "kuliner-heritage"]),
  },
  {
    id: "curated-situs-warungboto",
    slug: "situs-warungboto",
    name: "Situs Warungboto",
    kind: "attraction",
    summary: "Pesanggrahan dan pemandian kerajaan abad ke-18 dengan lengkungan bata kuno yang tenang.",
    description:
      "Pesanggrahan Rejowinangun atau Situs Warungboto mulai dibangun pada masa Sri Sultan Hamengkubuwono I dan disempurnakan oleh Hamengkubuwono II. Arsitektur lorong lengkung, kolam mata air, dan taman bertingkatnya menghadirkan suasana pusaka yang jauh lebih lengang dibanding Taman Sari.",
    address: "Jl. Veteran No.77, Warungboto, Umbulharjo, Kota Yogyakarta",
    photoUrls: ["/images/situs-warungboto.jpg"],
    latitude: -7.8103,
    longitude: 110.3932,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: DAILY_HOURS,
    facilities: ["Area Foto", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia", "Pemandu lokal"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pick(["cagar-budaya"]),
  },
  {
    id: "curated-pura-pakualaman",
    slug: "pura-pakualaman",
    name: "Pura Pakualaman",
    kind: "attraction",
    summary: "Istana Kadipaten Pakualaman dengan Pendopo Sewatama dan museum pusaka klasik di pusat kota.",
    description:
      "Didirikan pada 1813 oleh Pangeran Natakusuma (KGPAA Paku Alam I), Pura Pakualaman adalah kediaman resmi Kadipaten Pakualaman. Wisatawan dapat melihat arsitektur Regol Danawara, Pendopo Sewatama, kereta pusaka, serta koleksi manuskrip dan busana tradisi di Museum Pura Pakualaman.",
    address: "Jl. Sultan Agung, Gunungketur, Pakualaman, Kota Yogyakarta",
    photoUrls: ["/images/pura-pakualaman.jpg"],
    latitude: -7.801,
    longitude: 110.3762,
    ticketPriceIdr: 10000,
    visitDurationMinutes: 75,
    openingHours: {
      monday: [{ open: "08:30", close: "14:00" }],
      tuesday: [{ open: "08:30", close: "14:00" }],
      wednesday: [{ open: "08:30", close: "14:00" }],
      thursday: [{ open: "08:30", close: "14:00" }],
      saturday: [{ open: "08:30", close: "14:00" }],
      sunday: [{ open: "08:30", close: "14:00" }],
    },
    facilities: ["Museum Pusaka", "Pemandu Lokal", "Toilet", "Parkir"],
    accessibilityFeatures: ["Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pick(["cagar-budaya", "museum"]),
  },
  {
    id: "curated-panggung-krapyak",
    slug: "panggung-krapyak",
    name: "Panggung Krapyak",
    kind: "attraction",
    summary: "Bangunan pusaka tahun 1760 yang menandai titik selatan Sumbu Filosofis Yogyakarta.",
    description:
      "Dikenal pula sebagai Kandang Menjangan, Panggung Krapyak dibangun pada masa Sri Sultan Hamengkubuwono I. Struktur bata kokoh berlantai dua ini menjadi ujung selatan garis imajiner Sumbu Filosofis yang melambangkan awal perjalanan hidup manusia menuju Keraton dan Tugu.",
    address: "Jl. K.H. Ali Maksum, Krapyak, Mantrijeron, Kota Yogyakarta",
    photoUrls: ["/images/panggung-krapyak.jpg"],
    latitude: -7.8276,
    longitude: 110.3607,
    ticketPriceIdr: 0,
    visitDurationMinutes: 45,
    openingHours: OPEN_24H,
    facilities: ["Area Terbuka", "Papan Informasi Sumbu Filosofis", "Parkir Sekitar"],
    accessibilityFeatures: ["Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pick(["cagar-budaya"]),
  },
  {
    id: "curated-museum-sandi-yogyakarta",
    slug: "museum-sandi-yogyakarta",
    name: "Museum Sandi Yogyakarta",
    kind: "attraction",
    summary: "Satu-satunya museum kriptografi di Indonesia yang menempati bangunan heritage Kotabaru.",
    description:
      "Berlokasi di kawasan kota taman bersejarah Kotabaru, Museum Sandi menyimpan koleksi mesin sandi era perjuangan kemerdekaan, kode rahasia militer, hingga simulasi pemecahan sandi interaktif yang cocok bagi pelajar maupun pecinta sejarah.",
    address: "Jl. Faridan M Noto No.21, Kotabaru, Gondokusuman, Kota Yogyakarta",
    photoUrls: ["/images/museum-sandi-yogyakarta.jpg"],
    latitude: -7.7866,
    longitude: 110.3711,
    ticketPriceIdr: 0,
    visitDurationMinutes: 75,
    openingHours: {
      tuesday: [{ open: "08:30", close: "15:00" }],
      wednesday: [{ open: "08:30", close: "15:00" }],
      thursday: [{ open: "08:30", close: "15:00" }],
      friday: [{ open: "08:30", close: "15:00" }],
      saturday: [{ open: "09:00", close: "15:00" }],
      sunday: [{ open: "09:00", close: "15:00" }],
    },
    facilities: ["Pemandu Museum", "Ruang AC", "Ruang Audio Visual", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pick(["museum", "cagar-budaya"]),
  },
  {
    id: "curated-museum-sasmitaloka-sudirman",
    slug: "museum-sasmitaloka-sudirman",
    name: "Museum Sasmitaloka Jenderal Sudirman",
    kind: "attraction",
    summary: "Bekas kediaman resmi Panglima Besar Jenderal Sudirman yang menyimpan tandu gerilya dan koleksi sejarah.",
    description:
      "Menempati rumah kolonial asri di Jalan Bintaran Wetan, Museum Sasmitaloka Pangsar Jenderal Sudirman memamerkan ruang kerja asli, tandu perang gerilya, diorama perjuangan, serta koleksi pribadi Panglima Besar TNI pertama Indonesia.",
    address: "Jl. Bintaran Wetan No.3, Gunungketur, Pakualaman, Kota Yogyakarta",
    photoUrls: ["/images/museum-sasmitaloka-sudirman.jpg"],
    latitude: -7.802,
    longitude: 110.3755,
    ticketPriceIdr: 5000,
    visitDurationMinutes: 75,
    openingHours: {
      tuesday: [{ open: "08:00", close: "14:00" }],
      wednesday: [{ open: "08:00", close: "14:00" }],
      thursday: [{ open: "08:00", close: "14:00" }],
      friday: [{ open: "08:00", close: "14:00" }],
      saturday: [{ open: "08:00", close: "14:00" }],
      sunday: [{ open: "08:00", close: "14:00" }],
    },
    facilities: ["Ruang Diorama", "Taman Asri", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Pemandu lokal", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pick(["museum", "cagar-budaya"]),
  },
  {
    id: "curated-masjid-syuhada-kotabaru",
    slug: "masjid-syuhada-kotabaru",
    name: "Masjid Syuhada Kotabaru",
    kind: "attraction",
    summary: "Masjid monumental tahun 1952 di kawasan heritage Kotabaru sebagai tanda syukur kemerdekaan RI.",
    description:
      "Diresmikan Presiden Soekarno pada 20 September 1952, Masjid Syuhada dibangun sebagai penghormatan atas jasa para pahlawan saat Yogyakarta menjadi Ibu Kota Republik. Arsitektur 17 anak tangga, 8 segi, dan 45 pilarnya melambangkan tanggal Proklamasi Kemerdekaan Indonesia.",
    address: "Jl. I Dewa Nyoman Oka No.13, Kotabaru, Gondokusuman, Kota Yogyakarta",
    photoUrls: ["/images/masjid-syuhada-kotabaru.jpg"],
    latitude: -7.7859,
    longitude: 110.3694,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: OPEN_24H,
    facilities: ["Ruang Ibadah Luas", "Perpustakaan", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "medium",
    categories: pick(["cagar-budaya"]),
  },
  {
    id: "curated-taman-budaya-yogyakarta",
    slug: "taman-budaya-yogyakarta",
    name: "Taman Budaya Yogyakarta",
    kind: "attraction",
    summary: "Pusat pameran seni rupa, teater, musik, dan festival budaya kontemporer di jantung kota.",
    description:
      "Berdiri berdampingan dengan Taman Pintar dan dekat Pasar Beringharjo, Taman Budaya Yogyakarta (TBY) memiliki Societet Militair bersejarah dan Concert Hall modern yang rutin menjadi tuan rumah pameran seni rupa, pertunjukan tari, film, dan sastra.",
    address: "Jl. Sriwedani No.1, Ngupasan, Gondomanan, Kota Yogyakarta",
    photoUrls: ["/images/taman-budaya-yogyakarta.jpg"],
    latitude: -7.8001,
    longitude: 110.3679,
    ticketPriceIdr: 0,
    visitDurationMinutes: 90,
    openingHours: DAILY_HOURS,
    facilities: ["Galeri Pameran", "Gedung Pertunjukan", "Kantin", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Toilet disabilitas", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "medium",
    categories: pick(["cagar-budaya", "museum"]),
  },
  {
    id: "curated-museum-biologi-ugm",
    slug: "museum-biologi-ugm",
    name: "Museum Biologi UGM",
    kind: "attraction",
    summary: "Museum edukasi flora, fauna, dan herbarium nusantara di bangunan kolonial teduh Jalan Sultan Agung.",
    description:
      "Dikelola Fakultas Biologi UGM sejak 1969, Museum Biologi menampilkan lebih dari 4.000 koleksi awetan satwa langka Indonesia, fosil tumbuhan, herbarium kering, dan diorama ekosistem tropis yang ramah bagi kunjungan keluarga maupun pelajar.",
    address: "Jl. Sultan Agung No.22, Wirogunan, Mergangsan, Kota Yogyakarta",
    photoUrls: ["/images/museum-biologi-ugm.jpg"],
    latitude: -7.8016,
    longitude: 110.3744,
    ticketPriceIdr: 10000,
    visitDurationMinutes: 60,
    openingHours: {
      monday: [{ open: "08:00", close: "16:00" }],
      tuesday: [{ open: "08:00", close: "16:00" }],
      wednesday: [{ open: "08:00", close: "16:00" }],
      thursday: [{ open: "08:00", close: "16:00" }],
      friday: [{ open: "08:00", close: "16:00" }],
      saturday: [{ open: "08:00", close: "15:00" }],
      sunday: [{ open: "08:00", close: "15:00" }],
    },
    facilities: ["Ruang Koleksi Flora & Fauna", "Pemandu Edukasi", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia", "Pemandu lokal"],
    isAlternative: true,
    popularityLevel: "low",
    categories: pick(["museum"]),
  },
  // --- 8 Destinasi Wisata Kuliner Legendaris Kota Yogyakarta ---
  {
    id: "curated-sentra-gudeg-wijilan",
    slug: "sentra-gudeg-wijilan",
    name: "Sentra Gudeg Wijilan (Gudeg Yu Djum)",
    kind: "attraction",
    summary: "Kampung kuliner gudeg legendaris di timur Alun-Alun Utara dengan cita rasa gudeg kering khas Keraton sejak 1950-an.",
    description:
      "Terletak hanya beberapa langkah dari Plengkung Wijilan dan Keraton Yogyakarta, koridor Jalan Wijilan dipenuhi deretan warung gudeg turun-temurun seperti Gudeg Yu Djum dan Bu Slamet. Pengunjung dapat menikmati sepiring gudeg nangka manis gurih dengan krecek pedas, telur pindang, dan areh kental, sekaligus membawa pulang gudeg kendil sebagai oleh-oleh.",
    address: "Jl. Wijilan, Panembahan, Kraton, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-gudeg-wijilan.jpg"],
    latitude: -7.8045,
    longitude: 110.3667,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: {
      monday: [{ open: "06:00", close: "22:00" }],
      tuesday: [{ open: "06:00", close: "22:00" }],
      wednesday: [{ open: "06:00", close: "22:00" }],
      thursday: [{ open: "06:00", close: "22:00" }],
      friday: [{ open: "06:00", close: "22:00" }],
      saturday: [{ open: "06:00", close: "22:00" }],
      sunday: [{ open: "06:00", close: "22:00" }],
    },
    facilities: ["Area Makan Lesehan", "Oleh-Oleh Gudeg Kendil", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia", "Jalur kursi roda"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["kuliner-heritage"]),
  },
  {
    id: "curated-kopi-joss-lik-man",
    slug: "angkringan-kopi-joss-lik-man",
    name: "Angkringan Kopi Joss Lik Man",
    kind: "attraction",
    summary: "Pelopor Kopi Joss berbara arang panas dan kuliner angkringan malam legendaris di kawasan Stasiun Tugu sejak 1968.",
    description:
      "Berawal dari gerobak sederhana milik almarhum Lik Man di utara Stasiun Tugu, Angkringan Kopi Joss menjadi ikon wisata kuliner malam Yogyakarta. Sepotong arang membara dicelupkan langsung ke seduhan kopi hitam panas menghasilkan aroma karamel khas, nikmat disantap bersama nasi kucing, sate telur puyuh, dan tempe bacem sambil duduk lesehan.",
    address: "Jl. Wongsodirjan, Sosromenduran, Gedongtengen, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-kopi-joss.jpg"],
    latitude: -7.7885,
    longitude: 110.3646,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: {
      monday: [{ open: "17:00", close: "23:59" }],
      tuesday: [{ open: "17:00", close: "23:59" }],
      wednesday: [{ open: "17:00", close: "23:59" }],
      thursday: [{ open: "17:00", close: "23:59" }],
      friday: [{ open: "17:00", close: "23:59" }],
      saturday: [{ open: "17:00", close: "23:59" }],
      sunday: [{ open: "17:00", close: "23:59" }],
    },
    facilities: ["Area Lesehan", "Kuliner Malam", "Parkir Motor & Mobil"],
    accessibilityFeatures: ["Jalur kursi roda"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["kuliner-heritage"]),
  },
  {
    id: "curated-pasar-ngasem-kuliner",
    slug: "sentra-kuliner-pasar-ngasem",
    name: "Sentra Kuliner Pasar Ngasem",
    kind: "attraction",
    summary: "Pasar tradisional sarapan pagi dekat Taman Sari yang terkenal dengan apem beras, brongkos, bubur krecek, dan jenang Jawa.",
    description:
      "Dahulu dikenal sebagai pasar burung bersejarah sejak 1809, Pasar Ngasem kini menjadi surga sarapan kuliner pusaka di lingkungan Njeron Beteng. Setiap pagi pengunjung bisa menyaksikan pembuatan apem beras hangat di atas tungku arang, mencicipi brongkos koyor, soto daging, serta aneka jajanan pasar tradisional sebelum berjalan kaki ke Taman Sari.",
    address: "Jl. Polowijan No.11, Patehan, Kraton, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-pasar-ngasem.jpg"],
    latitude: -7.8087,
    longitude: 110.3601,
    ticketPriceIdr: 0,
    visitDurationMinutes: 75,
    openingHours: {
      monday: [{ open: "06:00", close: "15:00" }],
      tuesday: [{ open: "06:00", close: "15:00" }],
      wednesday: [{ open: "06:00", close: "15:00" }],
      thursday: [{ open: "06:00", close: "15:00" }],
      friday: [{ open: "06:00", close: "15:00" }],
      saturday: [{ open: "06:00", close: "15:00" }],
      sunday: [{ open: "06:00", close: "15:00" }],
    },
    facilities: ["Sentra Jajanan Tradisional", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia", "Pemandu lokal"],
    isAlternative: true,
    popularityLevel: "medium",
    categories: pick(["kuliner-heritage", "cagar-budaya"]),
  },
  {
    id: "curated-bakpia-pathok-25",
    slug: "sentra-bakpia-pathok-25",
    name: "Sentra Bakpia Pathok 25",
    kind: "attraction",
    summary: "Kampung produsen bakpia legendaris di kawasan Pathok tempat wisatawan melihat proses panggang bakpia hangat langsung dari oven.",
    description:
      "Kawasan Pathok di Kemantren Ngampilan merupakan rumah asli penganan khas Yogyakarta sejak pertengahan abad ke-20. Di Sentra Bakpia Pathok 25, pengunjung dapat melihat langsung proses pencetakan hingga pemanggangan bakpia kacang hijau, kumbu hitam, dan keju yang disajikan hangat untuk dinikmati langsung atau dibawa pulang.",
    address: "Jl. AIP II KS Tubun, Ngampilan, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-bakpia-pathok.jpg"],
    latitude: -7.7985,
    longitude: 110.3578,
    ticketPriceIdr: 0,
    visitDurationMinutes: 45,
    openingHours: {
      monday: [{ open: "06:00", close: "21:00" }],
      tuesday: [{ open: "06:00", close: "21:00" }],
      wednesday: [{ open: "06:00", close: "21:00" }],
      thursday: [{ open: "06:00", close: "21:00" }],
      friday: [{ open: "06:00", close: "21:00" }],
      saturday: [{ open: "06:00", close: "21:00" }],
      sunday: [{ open: "06:00", close: "21:00" }],
    },
    facilities: ["Dapur Terbuka", "Pusat Oleh-Oleh", "Toilet", "Parkir"],
    accessibilityFeatures: ["Jalur kursi roda", "Parkir ramah lansia"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["kuliner-heritage"]),
  },
  {
    id: "curated-gudeg-pawon",
    slug: "gudeg-pawon-yogyakarta",
    name: "Gudeg Pawon Umbulharjo",
    kind: "attraction",
    summary: "Kuliner malam ikonik tempat pengunjung mengantre langsung di dapur kayu bakar tradisional untuk menikmati gudeg basah hangat.",
    description:
      "Berdiri sejak 1958 di gang tenang Jalan Janturan, Gudeg Pawon menghadirkan pengalaman kuliner otentik Yogyakarta: makanan disajikan langsung dari tungku kayu bakar di dapur rumah (*pawon*). Porsi gudeg basah gurih yang tidak terlalu manis berpadu dengan sambal goreng krecek pedas dan ayam kampung empuk.",
    address: "Jl. Janturan UH/IV No.36, Warungboto, Umbulharjo, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-gudeg-pawon.jpg"],
    latitude: -7.8079,
    longitude: 110.3911,
    ticketPriceIdr: 0,
    visitDurationMinutes: 60,
    openingHours: {
      monday: [{ open: "17:30", close: "21:00" }],
      tuesday: [{ open: "17:30", close: "21:00" }],
      wednesday: [{ open: "17:30", close: "21:00" }],
      thursday: [{ open: "17:30", close: "21:00" }],
      friday: [{ open: "17:30", close: "21:00" }],
      saturday: [{ open: "17:30", close: "21:00" }],
      sunday: [{ open: "17:30", close: "21:00" }],
    },
    facilities: ["Dapur Tradisional", "Area Makan", "Parkir Sekitar"],
    accessibilityFeatures: ["Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "high",
    categories: pick(["kuliner-heritage"]),
  },
  {
    id: "curated-bakmi-jawa-mbah-gito",
    slug: "bakmi-jawa-mbah-gito",
    name: "Bakmi Jawa Mbah Gito",
    kind: "attraction",
    summary: "Kedai bakmi godhog dan goreng berkuah kaldu ayam kampung di dalam rumah kayu Jawa penuh ornamen wayang di Kotagede.",
    description:
      "Dimasak satu per satu di atas anglo arang oleh juru masak tradisional, Bakmi Jawa Mbah Gito di kawasan Rejowinangun menawarkan cita rasa bakmi godhog, bakmi goreng, dan magelangan yang harum asap arang. Interior bangunan kayu bekas kandang sapi yang disulap menjadi ruang joglo penuh lukisan wayang dan iringan gamelan menjadikannya destinasi makan malam berkesan.",
    address: "Jl. Nyi Ageng Nis No.9, Rejowinangun, Kotagede, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-bakmi-mbah-gito.jpg"],
    latitude: -7.8136,
    longitude: 110.3991,
    ticketPriceIdr: 0,
    visitDurationMinutes: 75,
    openingHours: {
      monday: [{ open: "11:00", close: "22:00" }],
      tuesday: [{ open: "11:00", close: "22:00" }],
      wednesday: [{ open: "11:00", close: "22:00" }],
      thursday: [{ open: "11:00", close: "22:00" }],
      friday: [{ open: "11:00", close: "22:00" }],
      saturday: [{ open: "11:00", close: "22:00" }],
      sunday: [{ open: "11:00", close: "22:00" }],
    },
    facilities: ["Rumah Joglo Tradisional", "Musik Gamelan", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia"],
    isAlternative: true,
    popularityLevel: "medium",
    categories: pick(["kuliner-heritage"]),
  },
  {
    id: "curated-house-of-raminten",
    slug: "house-of-raminten-kotabaru",
    name: "The House of Raminten Kotabaru",
    kind: "attraction",
    summary: "Rumah makan budaya Jawa ikonik di Kotabaru dengan hidangan sego kucing, wedang uwuh, dan jamu tradisional.",
    description:
      "Terletak di kawasan heritage Kotabaru, The House of Raminten memadukan kuliner tradisional terjangkau dengan atmosfer seni pertunjukan Jawa yang kental — lengkap dengan aroma dupa melati, pramusaji berkemben batik, alunan gendhing, serta menu favorit seperti sego kucing, ayam koteka, wedang uwuh, dan aneka jamu racikan sendiri.",
    address: "Jl. Faridan M Noto No.7, Kotabaru, Gondokusuman, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-house-of-raminten.jpg"],
    latitude: -7.7852,
    longitude: 110.3714,
    ticketPriceIdr: 0,
    visitDurationMinutes: 90,
    openingHours: {
      monday: [{ open: "09:00", close: "23:59" }],
      tuesday: [{ open: "09:00", close: "23:59" }],
      wednesday: [{ open: "09:00", close: "23:59" }],
      thursday: [{ open: "09:00", close: "23:59" }],
      friday: [{ open: "09:00", close: "23:59" }],
      saturday: [{ open: "09:00", close: "23:59" }],
      sunday: [{ open: "09:00", close: "23:59" }],
    },
    facilities: ["Area Lesehan & Meja", "Galeri Budaya", "Mushola", "Toilet", "Parkir"],
    accessibilityFeatures: ["Parkir ramah lansia", "Jalur kursi roda"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["kuliner-heritage"]),
  },
  {
    id: "curated-oseng-mercon-bu-narti",
    slug: "oseng-mercon-bu-narti",
    name: "Oseng-Oseng Mercon Bu Narti",
    kind: "attraction",
    summary: "Pelopor oseng-oseng mercon pedas legendaris sejak 1997 di koridor kuliner malam Jalan K.H. Ahmad Dahlan.",
    description:
      "Dinamai 'mercon' oleh budayawan Emha Ainun Nadjib karena sensasi pedas meledak dari puluhan cabai rawit merah, Oseng-Oseng Mercon Bu Narti menjadi salah satu kuliner malam paling dicari di Kota Yogyakarta. Tumisan kikil, koyor, dan daging sapi berbumbu gurih pedas disajikan hangat di warung tenda pinggir Jalan K.H. Ahmad Dahlan tak jauh dari Titik Nol Kilometer.",
    address: "Jl. K.H. Ahmad Dahlan No.107, Notoprajan, Ngampilan, Kota Yogyakarta",
    photoUrls: ["/images/kuliner-oseng-mercon.jpg"],
    latitude: -7.8016,
    longitude: 110.3586,
    ticketPriceIdr: 0,
    visitDurationMinutes: 45,
    openingHours: {
      monday: [{ open: "16:30", close: "23:00" }],
      tuesday: [{ open: "16:30", close: "23:00" }],
      wednesday: [{ open: "16:30", close: "23:00" }],
      thursday: [{ open: "16:30", close: "23:00" }],
      friday: [{ open: "16:30", close: "23:00" }],
      saturday: [{ open: "16:30", close: "23:00" }],
      sunday: [{ open: "16:30", close: "23:00" }],
    },
    facilities: ["Area Makan Lesehan", "Bawa Pulang Kemasan Vakum", "Parkir Tepi Jalan"],
    accessibilityFeatures: ["Jalur kursi roda"],
    isAlternative: false,
    popularityLevel: "high",
    categories: pick(["kuliner-heritage"]),
  },
];

export function isCuratedDestinationId(id: string): boolean {
  return id.startsWith("curated-");
}

export function getExtraDestinationBySlug(slug: string): Destination | null {
  return CURATED_EXTRA_DESTINATIONS.find((d) => d.slug === slug) ?? null;
}

export function getExtraDestinationById(id: string): Destination | null {
  return CURATED_EXTRA_DESTINATIONS.find((d) => d.id === id) ?? null;
}

export function filterExtraDestinations(filters: DestinationFilters = {}): Destination[] {
  const q = filters.q?.trim().toLowerCase();
  const loc = filters.location?.trim().toLowerCase();
  const fac = filters.facility?.trim().toLowerCase();
  const acc = filters.accessibility?.trim().toLowerCase();

  return CURATED_EXTRA_DESTINATIONS.filter((d) => {
    if (q) {
      const hay = `${d.name} ${d.summary ?? ""} ${d.description ?? ""} ${d.address ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.category && !d.categories.some((c) => c.slug === filters.category)) {
      return false;
    }
    if (filters.kind && d.kind !== filters.kind) return false;
    if (loc && !(d.address ?? "").toLowerCase().includes(loc)) return false;
    if (filters.minPrice !== undefined && (d.ticketPriceIdr ?? 0) < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && (d.ticketPriceIdr ?? 0) > filters.maxPrice) {
      return false;
    }
    if (fac && !d.facilities.some((f) => f.toLowerCase().includes(fac))) return false;
    if (acc && !d.accessibilityFeatures.some((a) => a.toLowerCase().includes(acc))) {
      return false;
    }
    return true;
  });
}

export function mergeWithExtraDestinations(
  backendRes: DestinationListResponse,
  filters: DestinationFilters = {}
): DestinationListResponse {
  const existingSlugs = new Set(backendRes.items.map((item) => item.slug));
  const extras = filterExtraDestinations(filters).filter(
    (d) => !existingSlugs.has(d.slug)
  );
  if (extras.length === 0) return backendRes;

  const limit = filters.limit ?? backendRes.limit ?? 50;
  const combined = [...backendRes.items, ...extras];
  return {
    ...backendRes,
    items: combined.slice(0, limit),
    total: backendRes.total + extras.length,
  };
}

export function scoreExtraRecommendations(
  prefs: TravelPreferences,
  existingSlugs: Set<string>
): DestinationRecommendation[] {
  return CURATED_EXTRA_DESTINATIONS.filter((d) => !existingSlugs.has(d.slug))
    .filter((d) => {
      const price = d.ticketPriceIdr ?? 0;
      const duration = d.visitDurationMinutes ?? 60;
      if (price > prefs.maxBudgetIdr) return false;
      if (duration > prefs.maxDurationMinutes) return false;
      if (prefs.accessibilityRequirements.length > 0) {
        const hasAll = prefs.accessibilityRequirements.every((req) =>
          d.accessibilityFeatures.some(
            (feat) => feat.toLowerCase() === req.toLowerCase()
          )
        );
        if (!hasAll) return false;
      }
      return true;
    })
    .map((dest) => {
      const matchedCats = dest.categories.filter((c) =>
        prefs.interests.includes(c.slug)
      );
      if (matchedCats.length === 0) return null;

      const price = dest.ticketPriceIdr ?? 0;
      const duration = dest.visitDurationMinutes ?? 60;
      const budgetFit =
        prefs.maxBudgetIdr > 0
          ? (prefs.maxBudgetIdr - price) / prefs.maxBudgetIdr
          : 0;
      const durationFit =
        prefs.maxDurationMinutes > 0
          ? (prefs.maxDurationMinutes - duration) / prefs.maxDurationMinutes
          : 0;

      const score =
        Math.round(
          (matchedCats.length * 100 +
            (dest.kind === "tourism_village" ? 30 : 0) +
            (dest.isAlternative ? 20 : 0) +
            Math.max(0, budgetFit) * 10 +
            Math.max(0, durationFit) * 5) *
            100
        ) / 100;

      const reasons: string[] = [
        `Sesuai minat: ${matchedCats.map((c) => c.name).join(", ")}`,
        `Harga tiket Rp${price.toLocaleString("id-ID")} memenuhi batas anggaran`,
        `Durasi kunjungan ${duration} menit sesuai waktu yang tersedia`,
      ];
      if (dest.isAlternative) {
        reasons.push("Termasuk destinasi alternatif");
      }
      if (prefs.accessibilityRequirements.length > 0) {
        reasons.push(
          `Memenuhi kebutuhan aksesibilitas: ${prefs.accessibilityRequirements.join(", ")}`
        );
      }

      return {
        destination: dest,
        score,
        reasons,
      };
    })
    .filter((rec): rec is DestinationRecommendation => Boolean(rec))
    .sort((a, b) => b.score - a.score);
}

/* Penyimpanan lokal aman khusus untuk destinasi kurasi ("curated-*") di dalam itinerary akun
   agar API backend tidak pernah menerima UUID asing. */
const EXTRA_STOPS_KEY = "sapajogja:curated-itinerary-stops:v1";

function readAllExtraStopMap(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(EXTRA_STOPS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export function saveExtraStopsForItinerary(itineraryId: string, curatedIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    const all = readAllExtraStopMap();
    if (curatedIds.length === 0) {
      delete all[itineraryId];
    } else {
      all[itineraryId] = curatedIds;
    }
    window.localStorage.setItem(EXTRA_STOPS_KEY, JSON.stringify(all));
  } catch {}
}

export function getExtraStopsForItinerary(
  itineraryId: string,
  startSequence: number
): ItineraryStop[] {
  const ids = readAllExtraStopMap()[itineraryId] ?? [];
  const stops: ItineraryStop[] = [];
  for (const id of ids) {
    const dest = getExtraDestinationById(id);
    if (!dest) continue;
    stops.push({
      destinationId: dest.id,
      slug: dest.slug,
      name: dest.name,
      kind: dest.kind,
      address: dest.address,
      ticketPriceIdr: dest.ticketPriceIdr,
      visitDurationMinutes: dest.visitDurationMinutes,
      latitude: dest.latitude,
      longitude: dest.longitude,
      sequenceNumber: startSequence + stops.length,
    });
  }
  return stops;
}
