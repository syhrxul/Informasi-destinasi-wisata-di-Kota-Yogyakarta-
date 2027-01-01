import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeParseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      const parsed = JSON.parse(trimmed);
      return (parsed as T) ?? fallback;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

export function formatIdr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "Belum tersedia";
  if (amount === 0) return "Gratis";
  return `Rp${Number(amount).toLocaleString("id-ID")}`;
}

export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "Fleksibel";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} mnt`;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} mnt`;
}

export function formatShortAddress(address: string | null | undefined): string {
  if (!address) return "Kota Yogyakarta";
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length <= 2) return address;
  return `${parts[0]}, ${parts[1]}`;
}

export function formatDateTimeId(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.valueOf())) return String(dateInput);
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatDateId(dateInput: string | null | undefined): string {
  if (!dateInput) return "-";
  const date = new Date(`${dateInput.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.valueOf())) return dateInput;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

const LOCAL_PHOTO_BY_SLUG: Record<string, string> = {
  // 21 Destinasi Basis Data Live SapaJogja (100% terisi foto)
  "taman-sari-yogyakarta": "/images/taman-sari-yogyakarta.jpg",
  "kampung-pusaka-kotagede": "/images/kampung-pusaka-kotagede.jpg",
  "kampung-wisata-prawirotaman": "/images/kampung-wisata-prawirotaman.jpg",
  "museum-sonobudoyo": "/images/museum-sonobudoyo.jpg",
  "kampung-wisata-tahunan": "/images/kampung-wisata-tahunan.jpg",
  "museum-benteng-vredeburg": "/images/museum-benteng-vredeburg.jpg",
  "museum-affandi-yogyakarta": "/images/museum-affandi-yogyakarta.jpg",
  "pasar-beringharjo": "/images/pasar-beringharjo.jpg",
  "keraton-yogyakarta": "/images/keraton-yogyakarta.jpg",
  "masjid-gedhe-kauman": "/images/masjid-gedhe-kauman.jpg",
  "taman-pintar": "/images/taman-pintar-yogyakarta.jpg",
  "taman-pintar-yogyakarta": "/images/taman-pintar-yogyakarta.jpg",
  malioboro: "/images/jalan-malioboro.jpg",
  "kawasan-malioboro": "/images/jalan-malioboro.jpg",
  "alun-alun-kidul": "/images/alun-alun-kidul.jpg",
  "alun-alun-keraton-utara": "/images/alun-alun-utara.jpg",
  "gedung-agung": "/images/gedung-agung.jpg",
  "gembira-loka-zoo": "/images/gembira-loka-zoo.jpg",
  "kampung-kode": "/images/kampung-code.jpg",
  "kampung-kauman": "/images/kampung-wisata-kauman.jpg",
  "kampung-wisata-rejowinangun": "/images/kampung-wisata-rejowinangun.jpg",
  "monumen-serangan-umum-1-maret": "/images/monumen-serangan-umum-1-maret.jpg",
  "museum-perjuangan-yogyakarta": "/images/museum-perjuangan-yogyakarta.jpg",

  // 10 Destinasi Kurasi Tambahan Kota Yogyakarta
  "tugu-yogyakarta": "/images/tugu-yogyakarta.jpg",
  "titik-nol-kilometer": "/images/titik-nol-kilometer.jpg",
  "situs-warungboto": "/images/situs-warungboto.jpg",
  "pura-pakualaman": "/images/pura-pakualaman.jpg",
  "panggung-krapyak": "/images/panggung-krapyak.jpg",
  "museum-sandi-yogyakarta": "/images/museum-sandi-yogyakarta.jpg",
  "museum-sasmitaloka-sudirman": "/images/museum-sasmitaloka-sudirman.jpg",
  "masjid-syuhada-kotabaru": "/images/masjid-syuhada-kotabaru.jpg",
  "taman-budaya-yogyakarta": "/images/taman-budaya-yogyakarta.jpg",
  "museum-biologi-ugm": "/images/museum-biologi-ugm.jpg",

  // 8 Destinasi Wisata Kuliner Legendaris Kota Yogyakarta
  "sentra-gudeg-wijilan": "/images/kuliner-gudeg-wijilan.jpg",
  "angkringan-kopi-joss-lik-man": "/images/kuliner-kopi-joss.jpg",
  "sentra-kuliner-pasar-ngasem": "/images/kuliner-pasar-ngasem.jpg",
  "sentra-bakpia-pathok-25": "/images/kuliner-bakpia-pathok.jpg",
  "gudeg-pawon-yogyakarta": "/images/kuliner-gudeg-pawon.jpg",
  "bakmi-jawa-mbah-gito": "/images/kuliner-bakmi-mbah-gito.jpg",
  "house-of-raminten-kotabaru": "/images/kuliner-house-of-raminten.jpg",
  "oseng-mercon-bu-narti": "/images/kuliner-oseng-mercon.jpg",
};

export function normalizePhotoUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  // Ubah URL lokal seed (http://localhost:3000/images/...) menjadi path relatif agar aman di semua domain/port
  return trimmed.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/images\/)/i, "$3");
}

export function resolveDestinationPhotos(photoUrls: unknown, slug?: string): string[] {
  const parsed = safeParseJson<string[]>(photoUrls, [])
    .filter((u): u is string => typeof u === "string")
    .map(normalizePhotoUrl)
    .filter(Boolean);
  if (parsed.length > 0) return parsed;
  if (slug && LOCAL_PHOTO_BY_SLUG[slug]) {
    return [LOCAL_PHOTO_BY_SLUG[slug]];
  }
  return [];
}
