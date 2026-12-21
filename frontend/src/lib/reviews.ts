export interface DestinationReview {
  id: string;
  slug: string;
  authorName: string;
  rating: number; // 1 - 5
  comment: string;
  createdAt: string;
}

export interface ReviewStats {
  average: number;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

const STORAGE_KEY = "sapajogja-reviews-v1";
export const REVIEWS_EVENT = "sapajogja-reviews-updated";

const SEED_REVIEWS: DestinationReview[] = [
  {
    id: "rev-1",
    slug: "taman-sari-yogyakarta",
    authorName: "Raka Pratama",
    rating: 5,
    comment: "Arsitektur kolam Umbul Binangun sangat terawat. Datang pagi hari jauh lebih tenang dan nyaman untuk berfoto.",
    createdAt: "2026-11-18T09:15:00+07:00",
  },
  {
    id: "rev-2",
    slug: "taman-sari-yogyakarta",
    authorName: "Nadia Kusuma",
    rating: 5,
    comment: "Pemandu lokal menjelaskan sejarah Sumur Gumuling dengan sangat menarik. Sangat direkomendasikan.",
    createdAt: "2026-12-02T14:20:00+07:00",
  },
  {
    id: "rev-3",
    slug: "kampung-pusaka-kotagede",
    authorName: "Bagas Santoso",
    rating: 5,
    comment: "Suasana gang kuno dan rumah tradisionalnya autentik sekali. Sempat melihat proses pembuatan kerajinan perak langsung.",
    createdAt: "2026-11-24T10:40:00+07:00",
  },
  {
    id: "rev-4",
    slug: "kampung-pusaka-kotagede",
    authorName: "Siti Rahmawati",
    rating: 4,
    comment: "Cocok untuk wisata jalan kaki santai, jangan lupa mencicipi jajanan kipo di sekitar pasar.",
    createdAt: "2026-12-05T16:10:00+07:00",
  },
  {
    id: "rev-5",
    slug: "kampung-wisata-prawirotaman",
    authorName: "Dimas Aditya",
    rating: 5,
    comment: "Suasana kampung kreatif yang ramah pejalan kaki, banyak kedai kopi dan galeri seni kecil yang estetik.",
    createdAt: "2026-11-29T18:05:00+07:00",
  },
  {
    id: "rev-6",
    slug: "museum-sonobudoyo",
    authorName: "Ayu Lestari",
    rating: 5,
    comment: "Koleksi wayang dan kerisnya sangat lengkap dan tertata modern. Pertunjukan wayang malamnya wajib ditonton!",
    createdAt: "2026-12-01T20:15:00+07:00",
  },
  {
    id: "rev-7",
    slug: "kampung-wisata-tahunan",
    authorName: "Fajar Nugroho",
    rating: 5,
    comment: "Pengalaman membatik tulis bersama warga lokal sangat berkesan, cocok untuk wisata edukasi bersama keluarga.",
    createdAt: "2026-11-21T11:30:00+07:00",
  },
  {
    id: "rev-8",
    slug: "museum-benteng-vredeburg",
    authorName: "Larasati Putri",
    rating: 5,
    comment: "Diorama sejarah kemerdekaannya sangat informatif dan ruangan museumnya sejuk serta bersih.",
    createdAt: "2026-12-06T13:45:00+07:00",
  },
  {
    id: "rev-9",
    slug: "museum-affandi-yogyakarta",
    authorName: "Hendra Wijaya",
    rating: 5,
    comment: "Arsitektur bangunannya unik sekali. Melihat lukisan asli Affandi dan mobil klasiknya terasa sangat inspiratif.",
    createdAt: "2026-11-27T15:00:00+07:00",
  },
  {
    id: "rev-10",
    slug: "pasar-beringharjo",
    authorName: "Dewi Anggraini",
    rating: 4,
    comment: "Pilihan batik dan jamu tradisional sangat beragam dengan harga bersahabat. Lebih nyaman datang sebelum siang.",
    createdAt: "2026-12-08T10:00:00+07:00",
  },
  {
    id: "rev-11",
    slug: "keraton-yogyakarta",
    authorName: "Budi Hartono",
    rating: 5,
    comment: "Nuansa budaya Jawa sangat kental. Abdi dalem sangat ramah dan pertunjukan gamelan paginya menenangkan.",
    createdAt: "2026-12-10T11:20:00+07:00",
  },
  {
    id: "rev-12",
    slug: "masjid-gedhe-kauman",
    authorName: "Farhan Hakim",
    rating: 5,
    comment: "Serambi masjid sangat teduh dan tenang, arsitektur kayu jatinya megah dan penuh nilai sejarah.",
    createdAt: "2026-12-09T12:30:00+07:00",
  },
  {
    id: "rev-13",
    slug: "taman-pintar-yogyakarta",
    authorName: "Intan Permata",
    rating: 5,
    comment: "Anak-anak betah sekali mencoba alat peraga sains dan menonton pertunjukan di planetarium.",
    createdAt: "2026-12-11T14:50:00+07:00",
  },
  {
    id: "rev-14",
    slug: "kawasan-malioboro",
    authorName: "Rizky Maulana",
    rating: 4,
    comment: "Jalur pedestrian sekarang jauh lebih rapi dan nyaman untuk jalan sore sambil menikmati kuliner khas Jogja.",
    createdAt: "2026-12-12T19:30:00+07:00",
  },
];

function readUserReviews(): DestinationReview[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DestinationReview[]) : [];
  } catch {
    return [];
  }
}

export function getReviewsBySlug(slug: string): DestinationReview[] {
  const userList = readUserReviews().filter((r) => r.slug === slug);
  const seedList = SEED_REVIEWS.filter((r) => r.slug === slug);
  return [...userList, ...seedList].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function addDestinationReview(input: {
  slug: string;
  authorName: string;
  rating: number;
  comment: string;
}): DestinationReview {
  const review: DestinationReview = {
    id: `rev-user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug: input.slug,
    authorName: input.authorName.trim(),
    rating: Math.max(1, Math.min(5, Math.round(input.rating))),
    comment: input.comment.trim(),
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    const existing = readUserReviews();
    const updated = [review, ...existing];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    window.dispatchEvent(new CustomEvent(REVIEWS_EVENT, { detail: { slug: input.slug } }));
  }

  return review;
}

export function getReviewStats(slug: string): ReviewStats {
  const list = getReviewsBySlug(slug);
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  if (list.length === 0) {
    return { average: 0, count: 0, distribution };
  }
  let sum = 0;
  for (const item of list) {
    const r = Math.max(1, Math.min(5, Math.round(item.rating))) as 1 | 2 | 3 | 4 | 5;
    sum += r;
    distribution[r] += 1;
  }
  return {
    average: Number((sum / list.length).toFixed(1)),
    count: list.length,
    distribution,
  };
}
