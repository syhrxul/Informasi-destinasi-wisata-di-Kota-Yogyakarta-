import {
  DEMO_CATEGORIES,
  demoGetDestinationBySlug,
  demoListDestinations,
  demoRecommend,
} from "@/lib/demo-data";
import {
  getExtraDestinationBySlug,
  getExtraStopsForItinerary,
  isCuratedDestinationId,
  mergeWithExtraDestinations,
  saveExtraStopsForItinerary,
  scoreExtraRecommendations,
} from "@/lib/extra-destinations";

export type UserRole =
  | "tourist"
  | "destination_manager"
  | "tourism_officer"
  | "tourism_head"
  | "system_admin";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export type DestinationKind = "attraction" | "tourism_village";
export type PopularityLevel = "low" | "medium" | "high" | null;

export interface DestinationCategory {
  id?: string;
  slug: string;
  name: string;
  createdAt?: string;
}

export interface OpeningInterval {
  open: string;
  close: string;
}

export type OpeningHoursMap = Record<string, OpeningInterval[]>;

export interface Destination {
  id: string;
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
  openingHours: OpeningHoursMap;
  facilities: string[];
  accessibilityFeatures: string[];
  isAlternative: boolean;
  popularityLevel: PopularityLevel;
  categories: DestinationCategory[];
}

export interface DestinationListResponse {
  items: Destination[];
  page: number;
  limit: number;
  total: number;
}

export interface DestinationFilters {
  q?: string;
  category?: string;
  kind?: DestinationKind;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  facility?: string;
  accessibility?: string;
  openNow?: boolean;
  page?: number;
  limit?: number;
}

export interface TravelPreferences {
  interests: string[];
  maxBudgetIdr: number;
  maxDurationMinutes: number;
  accessibilityRequirements: string[];
  limit?: number;
}

export interface DestinationRecommendation {
  destination: Destination;
  score: number;
  reasons: string[];
}

export interface RecommendationResponse {
  preferences: TravelPreferences;
  count: number;
  recommendations: DestinationRecommendation[];
}

export interface ItinerarySummary {
  id: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  dailyBudgetIdr: number | null;
  createdAt: string;
  updatedAt: string;
  stopCount: number;
}

export interface ItineraryStop {
  destinationId: string;
  slug: string;
  name: string;
  kind: DestinationKind;
  address: string | null;
  ticketPriceIdr: number | null;
  visitDurationMinutes: number | null;
  latitude: number | null;
  longitude: number | null;
  sequenceNumber: number;
}

export interface ItineraryDetail {
  id: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  dailyBudgetIdr: number | null;
  createdAt: string;
  updatedAt: string;
  stops: ItineraryStop[];
  estimatesComplete: boolean;
  totalEstimatedCostIdr: number | null;
  totalDurationMinutes: number | null;
  routeStatus: string;
}

export interface StaffDestinationItem {
  id: string;
  slug: string;
  name: string;
  kind: DestinationKind;
  summary: string | null;
  address: string | null;
  ticketPriceIdr: number | null;
  status: "draft" | "published" | "archived";
  verification: "unverified" | "verified";
  updatedAt: string;
}

export interface DestinationWritePayload {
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
  openingHours: OpeningHoursMap;
  facilities: string[];
  accessibilityFeatures: string[];
  isAlternative: boolean;
  popularityLevel: PopularityLevel;
  categories: string[];
}

export interface ChangeRequestItem {
  id: string;
  destinationId: string | null;
  requestKind: "create" | "update";
  proposedData: unknown;
  status: "pending" | "approved" | "rejected";
  reviewNote: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  submittedBy: string;
  reviewedBy: string | null;
  destinationName: string | null;
}

export interface AnalyticsSummary {
  windowDays: number;
  totals: {
    searches: number;
    recommendationExposures: number;
  };
  preferenceTrends: Array<{
    categorySlug: string;
    searches: number;
    recommendationRequests: number;
  }>;
  recommendedDestinations: Array<{
    destinationId: string;
    name: string;
    kind: DestinationKind;
    isAlternative: number | boolean;
    recommendationExposures: number;
  }>;
  alternativeExposure: number;
  tourismVillageExposure: number;
}

export interface SystemHealth {
  status: "ok" | "degraded";
  database: "ok" | "unavailable";
  uptimeSeconds?: number;
  nodeVersion?: string;
  memoryBytes?: {
    rss: number;
    heapUsed: number;
    heapTotal: number;
  };
  checkedAt?: string;
}

export interface ManagedUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: "active" | "disabled";
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogItem {
  id: number | string;
  actorUserId: string | null;
  actorName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: unknown;
  createdAt: string;
}

export interface MapIntegrationItem {
  provider: "google_maps" | "mapbox";
  updatedAt: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, {
    ...init,
    headers,
    credentials: "include",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const code = typeof data.error === "string" ? data.error : `http_${res.status}`;
    const message =
      typeof data.message === "string"
        ? data.message
        : typeof data.error === "string"
        ? humanizeErrorCode(data.error)
        : `Permintaan gagal (${res.status}).`;
    throw new ApiError(res.status, code, message);
  }

  return data as T;
}

function humanizeErrorCode(code: string): string {
  const map: Record<string, string> = {
    authentication_required: "Silakan masuk terlebih dahulu untuk mengakses fitur ini.",
    role_not_allowed: "Akun Anda tidak memiliki izin untuk melakukan tindakan ini.",
    invalid_credentials: "Email atau kata sandi tidak sesuai.",
    email_already_registered: "Email ini sudah terdaftar.",
    destination_not_found: "Destinasi tidak ditemukan.",
    destination_slug_already_exists: "Slug destinasi sudah digunakan.",
    itinerary_not_found: "Rencana perjalanan tidak ditemukan.",
    service_unavailable: "Layanan sedang tidak tersedia. Coba beberapa saat lagi.",
    database_unavailable: "Koneksi basis data sedang terganggu.",
  };
  return map[code] ?? code;
}

function isBackendOfflineError(err: unknown): boolean {
  if (err instanceof ApiError) return err.status >= 500;
  return true;
}

export const api = {
  auth: {
    me: () => request<{ user: AuthUser }>("/api/v1/auth/me"),
    login: (email: string, password: string) =>
      request<{ user: AuthUser }>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (fullName: string, email: string, password: string) =>
      request<{ user: AuthUser }>("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password }),
      }),
    logout: () =>
      request<void>("/api/v1/auth/logout", {
        method: "POST",
      }),
  },

  categories: {
    list: async () => {
      try {
        return await request<{ items: DestinationCategory[] }>("/api/v1/categories");
      } catch (err) {
        if (isBackendOfflineError(err)) return { items: DEMO_CATEGORIES };
        throw err;
      }
    },
    create: (name: string, slug: string) =>
      request<DestinationCategory>("/api/v1/categories", {
        method: "POST",
        body: JSON.stringify({ name, slug }),
      }),
  },

  destinations: {
    list: async (filters: DestinationFilters = {}) => {
      const params = new URLSearchParams();
      if (filters.q?.trim()) params.set("q", filters.q.trim().slice(0, 120));
      if (filters.category?.trim()) params.set("category", filters.category.trim().slice(0, 120));
      if (filters.kind === "attraction" || filters.kind === "tourism_village") {
        params.set("kind", filters.kind);
      }
      if (filters.location?.trim()) params.set("location", filters.location.trim().slice(0, 120));
      if (filters.minPrice !== undefined && Number.isFinite(filters.minPrice)) {
        params.set("minPrice", String(Math.max(0, Math.round(filters.minPrice))));
      }
      if (filters.maxPrice !== undefined && Number.isFinite(filters.maxPrice)) {
        params.set("maxPrice", String(Math.max(0, Math.round(filters.maxPrice))));
      }
      if (filters.facility?.trim()) params.set("facility", filters.facility.trim().slice(0, 120));
      if (filters.accessibility?.trim()) {
        params.set("accessibility", filters.accessibility.trim().slice(0, 120));
      }
      if (filters.openNow !== undefined) params.set("openNow", String(filters.openNow));
      if (filters.page && Number.isFinite(filters.page)) {
        params.set("page", String(Math.max(1, Math.round(filters.page))));
      }
      if (filters.limit && Number.isFinite(filters.limit)) {
        params.set("limit", String(Math.min(100, Math.max(1, Math.round(filters.limit)))));
      }
      const qs = params.toString();
      try {
        const res = await request<DestinationListResponse>(
          `/api/v1/destinations${qs ? `?${qs}` : ""}`
        );
        return mergeWithExtraDestinations(res, filters);
      } catch (err) {
        if (isBackendOfflineError(err)) {
          return mergeWithExtraDestinations(demoListDestinations(filters), filters);
        }
        throw err;
      }
    },
    getBySlug: async (slug: string) => {
      const extra = getExtraDestinationBySlug(slug);
      if (extra) return extra;
      try {
        return await request<Destination>(`/api/v1/destinations/${encodeURIComponent(slug)}`);
      } catch (err) {
        if (isBackendOfflineError(err)) {
          const found = demoGetDestinationBySlug(slug);
          if (found) return found;
        }
        throw err;
      }
    },
  },

  recommendations: {
    recommend: async (prefs: TravelPreferences) => {
      const safeInterests = Array.from(
        new Set(
          (prefs.interests ?? []).filter((s) =>
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)
          )
        )
      ).slice(0, 10);
      const safePrefs: TravelPreferences = {
        interests: safeInterests.length > 0 ? safeInterests : ["cagar-budaya"],
        maxBudgetIdr: Math.max(
          0,
          Number.isFinite(prefs.maxBudgetIdr) ? Math.round(prefs.maxBudgetIdr) : 50000
        ),
        maxDurationMinutes: Math.min(
          10080,
          Math.max(
            1,
            Number.isFinite(prefs.maxDurationMinutes)
              ? Math.round(prefs.maxDurationMinutes)
              : 240
          )
        ),
        accessibilityRequirements: Array.from(
          new Set(
            (prefs.accessibilityRequirements ?? [])
              .map((a) => a.trim())
              .filter((a) => a.length > 0 && a.length <= 80)
          )
        ).slice(0, 20),
        limit: Math.min(
          20,
          Math.max(1, Number.isFinite(prefs.limit) ? Math.round(prefs.limit!) : 12)
        ),
      };

      try {
        const res = await request<RecommendationResponse>("/api/v1/recommendations", {
          method: "POST",
          body: JSON.stringify(safePrefs),
        });
        const existingSlugs = new Set(
          res.recommendations.map((r) => r.destination.slug)
        );
        const extraRecs = scoreExtraRecommendations(safePrefs, existingSlugs);
        const merged = [...res.recommendations, ...extraRecs]
          .sort((a, b) => b.score - a.score)
          .slice(0, safePrefs.limit ?? 12);
        return {
          ...res,
          count: merged.length,
          recommendations: merged,
        };
      } catch (err) {
        if (isBackendOfflineError(err)) {
          const fallback = demoRecommend(safePrefs);
          const existingSlugs = new Set(
            fallback.recommendations.map((r) => r.destination.slug)
          );
          const extraRecs = scoreExtraRecommendations(safePrefs, existingSlugs);
          const merged = [...fallback.recommendations, ...extraRecs]
            .sort((a, b) => b.score - a.score)
            .slice(0, safePrefs.limit ?? 12);
          return {
            ...fallback,
            count: merged.length,
            recommendations: merged,
          };
        }
        throw err;
      }
    },
  },

  itineraries: {
    list: async () => {
      const res = await request<{ items: ItinerarySummary[] }>("/api/v1/itineraries");
      return {
        items: res.items.map((item) => ({
          ...item,
          stopCount:
            Number(item.stopCount ?? 0) +
            getExtraStopsForItinerary(item.id, 1).length,
        })),
      };
    },
    get: async (id: string) => {
      const detail = await request<ItineraryDetail>(
        `/api/v1/itineraries/${encodeURIComponent(id)}`
      );
      const extraStops = getExtraStopsForItinerary(id, detail.stops.length + 1);
      if (extraStops.length === 0) return detail;
      const allStops = [...detail.stops, ...extraStops];
      const costKnown = allStops.every((s) => s.ticketPriceIdr !== null);
      const durationKnown = allStops.every((s) => s.visitDurationMinutes !== null);
      return {
        ...detail,
        stops: allStops,
        estimatesComplete: costKnown && durationKnown,
        totalEstimatedCostIdr: costKnown
          ? allStops.reduce((sum, s) => sum + Number(s.ticketPriceIdr ?? 0), 0)
          : null,
        totalDurationMinutes: durationKnown
          ? allStops.reduce((sum, s) => sum + Number(s.visitDurationMinutes ?? 0), 0)
          : null,
      };
    },
    create: (payload: {
      title: string;
      startDate?: string | null;
      endDate?: string | null;
      dailyBudgetIdr?: number | null;
    }) =>
      request<{ id: string }>("/api/v1/itineraries", {
        method: "POST",
        body: JSON.stringify({
          title: payload.title,
          startDate: payload.startDate ?? null,
          endDate: payload.endDate ?? null,
          dailyBudgetIdr: payload.dailyBudgetIdr ?? null,
        }),
      }),
    update: (
      id: string,
      payload: {
        title?: string;
        startDate?: string | null;
        endDate?: string | null;
        dailyBudgetIdr?: number | null;
      }
    ) =>
      request<{ updated: boolean }>(`/api/v1/itineraries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    delete: async (id: string) => {
      await request<void>(`/api/v1/itineraries/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      saveExtraStopsForItinerary(id, []);
    },
    replaceStops: async (id: string, destinationIds: string[]) => {
      const uniqueIds = Array.from(new Set(destinationIds));
      const backendIds = uniqueIds
        .filter((dId) => !isCuratedDestinationId(dId) && dId.length <= 36)
        .slice(0, 30);
      const curatedIds = uniqueIds.filter((dId) => isCuratedDestinationId(dId));
      saveExtraStopsForItinerary(id, curatedIds);
      const res = await request<{ updated: boolean; stopCount: number }>(
        `/api/v1/itineraries/${encodeURIComponent(id)}/stops`,
        {
          method: "PUT",
          body: JSON.stringify({ destinationIds: backendIds }),
        }
      );
      return {
        ...res,
        stopCount: backendIds.length + curatedIds.length,
      };
    },
  },

  staff: {
    listDestinations: () =>
      request<{ items: StaffDestinationItem[] }>("/api/v1/staff/destinations"),
    createDestination: (payload: DestinationWritePayload) =>
      request<{ id: string; status: string; verification: string }>(
        "/api/v1/staff/destinations",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      ),
    updateDestination: (id: string, payload: DestinationWritePayload) =>
      request<{ id: string; status: string; verification: string }>(
        `/api/v1/staff/destinations/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      ),
    archiveDestination: (id: string) =>
      request<void>(`/api/v1/staff/destinations/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },

  management: {
    listChangeRequests: (status: "pending" | "approved" | "rejected" | "all" = "pending") =>
      request<{ items: ChangeRequestItem[] }>(
        `/api/v1/management/change-requests?status=${status}`
      ),
    submitChangeRequest: (destinationId: string | null, proposedData: DestinationWritePayload) =>
      request<{ id: string; status: string }>("/api/v1/management/change-requests", {
        method: "POST",
        body: JSON.stringify({ destinationId, proposedData }),
      }),
    reviewChangeRequest: (
      id: string,
      decision: "approve" | "reject",
      reviewNote: string | null
    ) =>
      request<{ requestId: string; destinationId: string | null; status: string }>(
        `/api/v1/management/change-requests/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ decision, reviewNote }),
        }
      ),
    assignManager: (userId: string, destinationId: string) =>
      request<{ assigned: boolean }>("/api/v1/management/destination-managers", {
        method: "POST",
        body: JSON.stringify({ userId, destinationId }),
      }),
  },

  analytics: {
    summary: (days = 30) =>
      request<AnalyticsSummary>(`/api/v1/analytics/summary?days=${days}`),
  },

  admin: {
    systemHealth: () => request<SystemHealth>("/api/v1/admin/system/health"),
    listUsers: (page = 1, limit = 50) =>
      request<{ items: ManagedUser[]; page: number; limit: number; total: number }>(
        `/api/v1/admin/users?page=${page}&limit=${limit}`
      ),
    createUser: (payload: {
      fullName: string;
      email: string;
      password: string;
      role: UserRole;
    }) =>
      request<{ user: ManagedUser }>("/api/v1/admin/users", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateUser: (
      id: string,
      payload: { role?: UserRole; status?: "active" | "disabled"; password?: string }
    ) =>
      request<{ user: { id: string } }>(`/api/v1/admin/users/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    listAuditLogs: (page = 1, limit = 50) =>
      request<{ items: AuditLogItem[]; page: number; limit: number; total: number }>(
        `/api/v1/admin/audit-logs?page=${page}&limit=${limit}`
      ),
    listMapIntegrations: () =>
      request<{ items: MapIntegrationItem[] }>("/api/v1/admin/map-integrations"),
    setMapIntegration: (provider: "google_maps" | "mapbox", apiKey: string) =>
      request<{ provider: string; configured: boolean }>(
        "/api/v1/admin/map-integrations",
        {
          method: "PUT",
          body: JSON.stringify({ provider, apiKey }),
        }
      ),
  },
};

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "tourist":
      return "/itineraries";
    case "destination_manager":
      return "/management/change-requests";
    case "tourism_officer":
      return "/staff/destinations";
    case "tourism_head":
      return "/admin";
    case "system_admin":
      return "/admin";
    default:
      return "/";
  }
}

export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    tourist: "Wisatawan",
    destination_manager: "Pengelola Destinasi",
    tourism_officer: "Staf Dinas",
    tourism_head: "Kepala Dinas",
    system_admin: "Admin Sistem",
  };
  return labels[role] ?? role;
}
