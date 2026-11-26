import type { DestinationKind } from "@/lib/destinations";

const WEEKDAYS = new Set([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);

export type DestinationWriteData = {
  slug: string;
  name: string;
  kind: DestinationKind;
  summary: string | null;
  description: string | null;
  address: string | null;
  photoUrls: string[];
  latitude: number | null;
  longitude: number | null;
  ticketPriceIdr: number | null;
  visitDurationMinutes: number | null;
  openingHours: Record<string, Array<{ open: string; close: string }>>;
  facilities: string[];
  accessibilityFeatures: string[];
  isAlternative: boolean;
  popularityLevel: "low" | "medium" | "high" | null;
  categories: string[];
};

type ValidationResult = { ok: true; data: DestinationWriteData } | { ok: false; message: string };

function text(value: unknown, max: number, field: string, required = false): string | null | string {
  if (value === undefined || value === null) {
    if (required) throw new Error(`${field} wajib diisi.`);
    return null;
  }
  if (typeof value !== "string") throw new Error(`${field} harus berupa teks.`);
  const result = value.trim();
  if (required && !result) throw new Error(`${field} wajib diisi.`);
  if (result.length > max) throw new Error(`${field} maksimal ${max} karakter.`);
  return result || null;
}

function nullableNumber(value: unknown, field: string, minimum: number, maximum: number) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${field} harus berupa bilangan bulat ${minimum}–${maximum}.`);
  }
  return value;
}

function nullableCoordinate(value: unknown, field: string, minimum: number, maximum: number) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < minimum || value > maximum) {
    throw new Error(`${field} berada di luar rentang koordinat yang valid.`);
  }
  return value;
}

function stringList(value: unknown, field: string, maxItems: number, maxLength: number) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > maxItems || value.some((item) => typeof item !== "string")) {
    throw new Error(`${field} harus berupa daftar teks (maksimal ${maxItems}).`);
  }
  const items = value.map((item) => item.trim());
  if (items.some((item) => !item || item.length > maxLength)) {
    throw new Error(`Isi ${field} tidak valid.`);
  }
  return [...new Set(items)];
}

function parseOpeningHours(value: unknown) {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error("openingHours harus berupa objek mingguan.");
  }

  const result: Record<string, Array<{ open: string; close: string }>> = {};
  for (const [day, intervals] of Object.entries(value)) {
    if (!WEEKDAYS.has(day) || !Array.isArray(intervals) || intervals.length > 8) {
      throw new Error("openingHours harus memakai nama hari bahasa Inggris dan daftar interval.");
    }
    result[day] = intervals.map((interval) => {
      if (typeof interval !== "object" || interval === null || Array.isArray(interval)) {
        throw new Error(`Interval jam buka ${day} tidak valid.`);
      }
      const record = interval as Record<string, unknown>;
      const open = record.open;
      const close = record.close;
      if (
        typeof open !== "string" ||
        typeof close !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(open) ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(close) ||
        open === close
      ) {
        throw new Error(`Jam buka/tutup untuk ${day} harus dalam format HH:MM dan tidak sama.`);
      }
      return { open, close };
    });
  }
  return result;
}

export function parseDestinationData(value: unknown): ValidationResult {
  try {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error("Data destinasi harus berupa objek JSON.");
    }

    const input = value as Record<string, unknown>;
    const slug = text(input.slug, 160, "slug", true) as string;
    const name = text(input.name, 200, "name", true) as string;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error("slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
    }

    if (input.kind !== "attraction" && input.kind !== "tourism_village") {
      throw new Error("kind harus attraction atau tourism_village.");
    }

    const latitude = nullableCoordinate(input.latitude, "latitude", -90, 90);
    const longitude = nullableCoordinate(input.longitude, "longitude", -180, 180);
    if ((latitude === null) !== (longitude === null)) {
      throw new Error("latitude dan longitude harus diisi bersama.");
    }

    const photoUrls = stringList(input.photoUrls, "photoUrls", 20, 2048);
    if (photoUrls.some((photoUrl) => !/^https?:\/\//i.test(photoUrl))) {
      throw new Error("photoUrls harus berisi URL http atau https.");
    }

    const popularityLevel = input.popularityLevel ?? null;
    if (popularityLevel !== null && !["low", "medium", "high"].includes(String(popularityLevel))) {
      throw new Error("popularityLevel harus low, medium, high, atau null.");
    }

    const isAlternative = input.isAlternative ?? false;
    if (typeof isAlternative !== "boolean") throw new Error("isAlternative harus boolean.");

    const categories = stringList(input.categories, "categories", 20, 120);
    if (categories.some((category) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category))) {
      throw new Error("Setiap kategori harus berupa slug yang valid.");
    }

    return {
      ok: true,
      data: {
        slug,
        name,
        kind: input.kind,
        summary: text(input.summary, 500, "summary"),
        description: text(input.description, 60_000, "description"),
        address: text(input.address, 500, "address"),
        photoUrls,
        latitude,
        longitude,
        ticketPriceIdr: nullableNumber(input.ticketPriceIdr, "ticketPriceIdr", 0, 4_294_967_295),
        visitDurationMinutes: nullableNumber(input.visitDurationMinutes, "visitDurationMinutes", 1, 65_535),
        openingHours: parseOpeningHours(input.openingHours),
        facilities: stringList(input.facilities, "facilities", 100, 80),
        accessibilityFeatures: stringList(input.accessibilityFeatures, "accessibilityFeatures", 50, 80),
        isAlternative,
        popularityLevel: popularityLevel as "low" | "medium" | "high" | null,
        categories,
      },
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Data destinasi tidak valid.",
    };
  }
}
