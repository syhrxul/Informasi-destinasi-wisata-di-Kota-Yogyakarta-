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
