export const GUEST_ITINERARY_TTL_MS = 60 * 60 * 1000;

const STORAGE_KEY = "jogjaloka-guest-itinerary";

export interface GuestItineraryDestination {
  id: string;
  name: string;
  slug: string;
}

export interface GuestItineraryDraft {
  title: string;
  destinations: GuestItineraryDestination[];
  expiresAt: number;
  saveRequested: boolean;
  itineraryId?: string;
}

function isGuestItineraryDestination(
  value: unknown
): value is GuestItineraryDestination {
  if (!value || typeof value !== "object") return false;
  const destination = value as Record<string, unknown>;
  return (
    typeof destination.id === "string" &&
    destination.id.length > 0 &&
    typeof destination.name === "string" &&
    destination.name.length > 0 &&
    typeof destination.slug === "string" &&
    destination.slug.length > 0
  );
}

function isGuestItineraryDraft(value: unknown): value is GuestItineraryDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Record<string, unknown>;

  return (
    typeof draft.title === "string" &&
    draft.title.trim().length > 0 &&
    draft.title.length <= 160 &&
    Array.isArray(draft.destinations) &&
    draft.destinations.every(isGuestItineraryDestination) &&
    typeof draft.expiresAt === "number" &&
    Number.isFinite(draft.expiresAt) &&
    (draft.saveRequested === undefined ||
      typeof draft.saveRequested === "boolean") &&
    (draft.itineraryId === undefined || typeof draft.itineraryId === "string")
  );
}

export function readGuestItinerary(
  now = Date.now()
): GuestItineraryDraft | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }

  if (
    !isGuestItineraryDraft(value) ||
    value.expiresAt <= now
  ) {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }

  return {
    ...value,
    saveRequested: value.saveRequested ?? false,
  };
}

export function writeGuestItinerary(
  draft: Omit<GuestItineraryDraft, "expiresAt"> &
    Partial<Pick<GuestItineraryDraft, "expiresAt">>,
  now = Date.now()
): GuestItineraryDraft {
  const next = {
    ...draft,
    expiresAt: now + GUEST_ITINERARY_TTL_MS,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearGuestItinerary(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}
