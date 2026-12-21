const errorResponse = {
  description: "Permintaan gagal atau layanan tidak tersedia.",
  content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
};

const sessionSecurity = [{ sessionCookie: [] }];
const jsonBody = (schema: Record<string, unknown>, description = "Data JSON") => ({
  required: true,
  content: { "application/json": { schema, description } },
});
const jsonResponse = (description: string, schema: Record<string, unknown>) => ({
  description,
  content: { "application/json": { schema } },
});
const roleDescription = (roles: string[]) => `Memerlukan sesi login. Role yang diizinkan: ${roles.join(", ")}.`;
const protectedResponses = (roles: string[]) => ({
  401: { description: "Belum login atau sesi sudah tidak berlaku." },
  403: { description: `Role tidak diizinkan. ${roleDescription(roles)}` },
  503: errorResponse,
});

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Yogyakarta Tourism API",
    version: "1.0.0",
    description: [
      "API untuk direktori destinasi, rekomendasi, itinerary, pengelolaan data, analitik, dan administrasi Sistem Rekomendasi Destinasi Wisata Kota Yogyakarta.",
      "Pendaftaran publik hanya membuat role tourist. Role internal dibuat oleh system_admin.",
      "Sesi memakai cookie HttpOnly bernama yogya_tourism_session. Gunakan HTTPS di luar komputer lokal.",
    ].join("\n\n"),
  },
  servers: [{ url: "/", description: "Server yang sama dengan halaman dokumentasi" }],
  tags: [
    { name: "Health", description: "Status aplikasi dan koneksi database." },
    { name: "Destinations", description: "Direktori publik, pencarian, filter, dan detail destinasi terverifikasi." },
    { name: "Recommendations", description: "Rekomendasi berdasarkan minat, anggaran, durasi, dan aksesibilitas." },
    { name: "Categories", description: "Daftar kategori publik dan pembuatan kategori oleh staf." },
    { name: "Authentication", description: "Pendaftaran wisatawan dan sesi login." },
    { name: "Itineraries", description: "Itinerary privat milik wisatawan dan daftar perhentiannya." },
    { name: "Destination Management", description: "Pengajuan, peninjauan, dan penugasan pengelola destinasi." },
    { name: "Staff", description: "Pengelolaan katalog oleh staf Dinas." },
    { name: "Analytics", description: "Ringkasan statistik untuk Kepala/Staf Dinas." },
    { name: "System Admin", description: "Manajemen akun, audit, kesehatan sistem, dan integrasi peta." },
  ],
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "yogya_tourism_session",
        description: "Cookie sesi dibuat otomatis oleh endpoint register/login dan disimpan sebagai HttpOnly cookie.",
      },
    },
    schemas: {
      ApiError: {
        type: "object",
        properties: {
          error: { type: "string", description: "Kode error." },
          message: { type: "string", description: "Penjelasan tambahan bila tersedia." },
        },
        required: ["error"],
      },
      UserRole: {
        type: "string",
        enum: ["tourist", "destination_manager", "tourism_officer", "tourism_head", "system_admin"],
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          fullName: { type: "string" },
          email: { type: "string", format: "email" },
          role: { $ref: "#/components/schemas/UserRole" },
          status: { type: "string", enum: ["active", "disabled"] },
        },
        required: ["id", "fullName", "email", "role"],
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          slug: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
          name: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
        required: ["id", "slug", "name"],
      },
      OpeningHours: {
        type: "object",
        description: "Jam buka mingguan. Hari yang tidak diketahui boleh dihilangkan; hari tutup memakai array kosong.",
        additionalProperties: {
          type: "array",
          maxItems: 8,
          items: {
            type: "object",
            properties: {
              open: { type: "string", pattern: "^([01]\\d|2[0-3]):[0-5]\\d$", example: "09:00" },
              close: { type: "string", pattern: "^([01]\\d|2[0-3]):[0-5]\\d$", example: "17:00" },
            },
            required: ["open", "close"],
          },
        },
      },
      Destination: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          slug: { type: "string" },
          name: { type: "string" },
          kind: { type: "string", enum: ["attraction", "tourism_village"] },
          summary: { type: ["string", "null"] },
          description: { type: ["string", "null"] },
          address: { type: ["string", "null"] },
          photoUrls: { type: "array", items: { type: "string", format: "uri" } },
          latitude: { type: ["number", "null"], minimum: -90, maximum: 90 },
          longitude: { type: ["number", "null"], minimum: -180, maximum: 180 },
          ticketPriceIdr: { type: ["integer", "null"], minimum: 0, description: "Harga tiket dalam rupiah." },
          visitDurationMinutes: { type: ["integer", "null"], minimum: 1 },
          openingHours: { $ref: "#/components/schemas/OpeningHours" },
          facilities: { type: "array", items: { type: "string" } },
          accessibilityFeatures: { type: "array", items: { type: "string" } },
          isAlternative: { type: "boolean" },
          popularityLevel: { type: ["string", "null"], enum: ["low", "medium", "high", null] },
          categories: { type: "array", items: { $ref: "#/components/schemas/Category" } },
        },
        required: ["id", "slug", "name", "kind", "photoUrls", "openingHours", "facilities", "accessibilityFeatures", "isAlternative", "categories"],
      },
      DestinationWrite: {
        type: "object",
        description: "Body lengkap untuk membuat atau mengganti data destinasi.",
        properties: {
          slug: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$", maxLength: 160 },
          name: { type: "string", minLength: 1, maxLength: 200 },
          kind: { type: "string", enum: ["attraction", "tourism_village"] },
          summary: { type: ["string", "null"], maxLength: 500 },
          description: { type: ["string", "null"], maxLength: 60000 },
          address: { type: ["string", "null"], maxLength: 500 },
          photoUrls: { type: "array", maxItems: 20, items: { type: "string", format: "uri", maxLength: 2048 } },
          latitude: { type: ["number", "null"], minimum: -90, maximum: 90 },
          longitude: { type: ["number", "null"], minimum: -180, maximum: 180 },
          ticketPriceIdr: { type: ["integer", "null"], minimum: 0, maximum: 4294967295 },
          visitDurationMinutes: { type: ["integer", "null"], minimum: 1, maximum: 65535 },
          openingHours: { $ref: "#/components/schemas/OpeningHours" },
          facilities: { type: "array", maxItems: 100, items: { type: "string", minLength: 1, maxLength: 80 } },
          accessibilityFeatures: { type: "array", maxItems: 50, items: { type: "string", minLength: 1, maxLength: 80 } },
          isAlternative: { type: "boolean", default: false },
          popularityLevel: { type: ["string", "null"], enum: ["low", "medium", "high", null] },
          categories: { type: "array", maxItems: 20, items: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } },
        },
        required: ["slug", "name", "kind"],
      },
      TravelPreferences: {
        type: "object",
        properties: {
          interests: { type: "array", minItems: 1, maxItems: 10, uniqueItems: true, items: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } },
          maxBudgetIdr: { type: "integer", minimum: 0, description: "Batas harga tiket dalam rupiah." },
          maxDurationMinutes: { type: "integer", minimum: 1, maximum: 10080 },
          accessibilityRequirements: { type: "array", maxItems: 20, uniqueItems: true, items: { type: "string", minLength: 1, maxLength: 80 } },
          limit: { type: "integer", minimum: 1, maximum: 20, default: 10 },
        },
        required: ["interests", "maxBudgetIdr", "maxDurationMinutes"],
      },
      Recommendation: {
        type: "object",
        properties: {
          destination: { $ref: "#/components/schemas/Destination" },
          score: { type: "number" },
          reasons: { type: "array", items: { type: "string" } },
        },
        required: ["destination", "score", "reasons"],
      },
      ItineraryWrite: {
        type: "object",
        properties: {
          title: { type: "string", minLength: 1, maxLength: 160 },
          startDate: { type: ["string", "null"], format: "date" },
          endDate: { type: ["string", "null"], format: "date" },
          dailyBudgetIdr: { type: ["integer", "null"], minimum: 0, maximum: 2000000000 },
        },
        required: ["title", "startDate", "endDate", "dailyBudgetIdr"],
      },
      ItineraryPatch: {
        type: "object",
        minProperties: 1,
        properties: {
          title: { type: "string", minLength: 1, maxLength: 160 },
          startDate: { type: ["string", "null"], format: "date" },
          endDate: { type: ["string", "null"], format: "date" },
          dailyBudgetIdr: { type: ["integer", "null"], minimum: 0, maximum: 2000000000 },
        },
      },
      Itinerary: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string" },
          startDate: { type: ["string", "null"], format: "date" },
          endDate: { type: ["string", "null"], format: "date" },
          dailyBudgetIdr: { type: ["integer", "null"] },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          stopCount: { type: "integer" },
          stops: { type: "array", items: { $ref: "#/components/schemas/ItineraryStop" } },
          estimatesComplete: { type: "boolean", description: "True jika seluruh biaya tiket dan durasi kunjungan diketahui." },
          totalEstimatedCostIdr: { type: ["integer", "null"] },
          totalDurationMinutes: { type: ["integer", "null"] },
          routeStatus: { type: "string", enum: ["map_provider_not_configured"] },
        },
        required: ["id", "title"],
      },
      ItineraryStop: {
        type: "object",
        properties: {
          destinationId: { type: "string", format: "uuid" },
          slug: { type: "string" },
          name: { type: "string" },
          kind: { type: "string", enum: ["attraction", "tourism_village"] },
          address: { type: "string" },
          ticketPriceIdr: { type: ["integer", "null"] },
          visitDurationMinutes: { type: ["integer", "null"] },
          latitude: { type: ["number", "null"] },
          longitude: { type: ["number", "null"] },
          sequenceNumber: { type: "integer" },
        },
      },
      AnalyticsSummary: {
        type: "object",
        properties: {
          windowDays: { type: "integer" },
          totals: { type: "object", properties: { searches: { type: "integer" }, recommendationExposures: { type: "integer" } } },
          preferenceTrends: { type: "array", items: { type: "object", properties: { categorySlug: { type: "string" }, searches: { type: "integer" }, recommendationRequests: { type: "integer" } } } },
          recommendedDestinations: { type: "array", items: { type: "object" } },
          alternativeExposure: { type: "integer" },
          tourismVillageExposure: { type: "integer" },
        },
      },
    },
  },
  paths: {
    "/api/v1/health": {
      get: { tags: ["Health"], summary: "Cek aplikasi dan database", responses: {
        200: jsonResponse("Semua pemeriksaan berhasil.", { type: "object", properties: { status: { const: "ok" }, service: { type: "string" }, checks: { type: "object" } } }),
        503: jsonResponse("Database tidak dapat dihubungi.", { type: "object", properties: { status: { const: "degraded" }, checks: { type: "object" } } }),
      } },
    },
    "/api/v1/destinations": {
      get: { tags: ["Destinations"], summary: "Cari dan filter direktori destinasi", description: "Hanya mengembalikan destinasi berstatus published dan verified. Default page=1 dan limit=20; limit maksimum 100.", parameters: [
        { name: "q", in: "query", schema: { type: "string", maxLength: 120 }, description: "Cari nama atau deskripsi." },
        { name: "category", in: "query", schema: { type: "string", maxLength: 120 } },
        { name: "kind", in: "query", schema: { type: "string", enum: ["attraction", "tourism_village"] } },
        { name: "location", in: "query", schema: { type: "string", maxLength: 120 } },
        { name: "minPrice", in: "query", schema: { type: "integer", minimum: 0 } },
        { name: "maxPrice", in: "query", schema: { type: "integer", minimum: 0 } },
        { name: "facility", in: "query", schema: { type: "string", maxLength: 120 } },
        { name: "accessibility", in: "query", schema: { type: "string", maxLength: 120 } },
        { name: "openNow", in: "query", schema: { type: "boolean" }, description: "Filter berdasarkan jam lokal Asia/Jakarta. Data jam buka yang tidak diketahui tidak cocok." },
        { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
      ], responses: {
        200: jsonResponse("Halaman hasil direktori.", { type: "object", properties: { items: { type: "array", items: { $ref: "#/components/schemas/Destination" } }, page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" } }, required: ["items", "page", "limit", "total"] }),
        400: errorResponse, 503: errorResponse,
      } },
    },
    "/api/v1/destinations/{slug}": {
      get: { tags: ["Destinations"], summary: "Ambil detail destinasi", parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }], responses: {
        200: jsonResponse("Detail destinasi.", { $ref: "#/components/schemas/Destination" }), 404: errorResponse, 503: errorResponse,
      } },
    },
    "/api/v1/recommendations": {
      post: { tags: ["Recommendations"], summary: "Buat rekomendasi personal", description: "Menyaring berdasarkan batas harga, durasi, aksesibilitas, dan minat; memberi prioritas keragaman untuk kampung wisata dan destinasi alternatif. Hasil kosong jika katalog tidak memiliki data yang cocok.", requestBody: jsonBody({ $ref: "#/components/schemas/TravelPreferences" }), responses: {
        200: jsonResponse("Daftar rekomendasi beserta skor dan alasan.", { type: "object", properties: { preferences: { $ref: "#/components/schemas/TravelPreferences" }, count: { type: "integer" }, recommendations: { type: "array", items: { $ref: "#/components/schemas/Recommendation" } } } }),
        400: errorResponse, 503: errorResponse,
      } },
    },
    "/api/v1/categories": {
      get: { tags: ["Categories"], summary: "Daftar kategori", responses: { 200: jsonResponse("Kategori yang dapat dipakai pada pencarian dan rekomendasi.", { type: "object", properties: { items: { type: "array", items: { $ref: "#/components/schemas/Category" } } } }), 503: errorResponse } },
      post: { tags: ["Categories"], summary: "Buat kategori", description: roleDescription(["tourism_officer", "system_admin"]), security: sessionSecurity, requestBody: jsonBody({ type: "object", properties: { slug: { type: "string", maxLength: 120, pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" }, name: { type: "string", maxLength: 120 } }, required: ["slug", "name"] }), responses: { 201: jsonResponse("Kategori berhasil dibuat.", { $ref: "#/components/schemas/Category" }), 400: errorResponse, 401: { description: "Belum login." }, 403: { description: roleDescription(["tourism_officer", "system_admin"]) }, 409: errorResponse, 503: errorResponse } },
    },
    "/api/v1/auth/register": {
      post: { tags: ["Authentication"], summary: "Daftarkan wisatawan", description: "Pendaftaran publik selalu membuat role tourist. Password minimal 12 dan maksimum 128 byte. Respons menetapkan cookie sesi HttpOnly.", requestBody: jsonBody({ type: "object", properties: { fullName: { type: "string", minLength: 2, maxLength: 160 }, email: { type: "string", format: "email", maxLength: 254 }, password: { type: "string", minLength: 12, maxLength: 128 } }, required: ["fullName", "email", "password"] }), responses: { 201: jsonResponse("Akun tourist dibuat dan sesi dimulai.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } }), 400: errorResponse, 409: errorResponse, 503: errorResponse } },
    },
    "/api/v1/auth/login": {
      post: { tags: ["Authentication"], summary: "Login", description: "Berhasil login menetapkan cookie sesi HttpOnly.", requestBody: jsonBody({ type: "object", properties: { email: { type: "string", format: "email" }, password: { type: "string", minLength: 1, maxLength: 128 } }, required: ["email", "password"] }), responses: { 200: jsonResponse("Login berhasil.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } }), 400: errorResponse, 401: errorResponse, 503: errorResponse } },
    },
    "/api/v1/auth/logout": {
      post: { tags: ["Authentication"], summary: "Logout", description: "Mencabut sesi pada cookie saat ini; endpoint tetap mengembalikan sukses jika tidak ada sesi.", responses: { 204: { description: "Sesi dicabut dan cookie dihapus." }, 503: errorResponse } },
    },
    "/api/v1/auth/me": {
      get: { tags: ["Authentication"], summary: "Lihat akun yang sedang login", security: sessionSecurity, responses: { 200: jsonResponse("Akun sesi saat ini.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } }), 401: { description: "Belum login atau sesi tidak berlaku." }, 503: errorResponse } },
    },
    "/api/v1/itineraries": {
      get: { tags: ["Itineraries"], summary: "Daftar itinerary milik wisatawan", description: roleDescription(["tourist"]), security: sessionSecurity, responses: { 200: jsonResponse("Daftar itinerary privat.", { type: "object", properties: { items: { type: "array", items: { $ref: "#/components/schemas/Itinerary" } } } }), ...protectedResponses(["tourist"]) } },
      post: { tags: ["Itineraries"], summary: "Buat itinerary", description: roleDescription(["tourist"]), security: sessionSecurity, requestBody: jsonBody({ $ref: "#/components/schemas/ItineraryWrite" }), responses: { 201: jsonResponse("Itinerary berhasil dibuat.", { type: "object", properties: { id: { type: "string", format: "uuid" } } }), 400: errorResponse, 413: errorResponse, ...protectedResponses(["tourist"]) } },
    },
    "/api/v1/itineraries/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
      get: { tags: ["Itineraries"], summary: "Detail itinerary dan estimasi", description: roleDescription(["tourist"]), security: sessionSecurity, responses: { 200: jsonResponse("Itinerary dan seluruh perhentian.", { $ref: "#/components/schemas/Itinerary" }), 404: errorResponse, ...protectedResponses(["tourist"]) } },
      patch: { tags: ["Itineraries"], summary: "Ubah judul, tanggal, atau anggaran itinerary", description: roleDescription(["tourist"]), security: sessionSecurity, requestBody: jsonBody({ $ref: "#/components/schemas/ItineraryPatch" }), responses: { 200: jsonResponse("Itinerary diperbarui.", { type: "object", properties: { updated: { type: "boolean" } } }), 400: errorResponse, 404: errorResponse, 413: errorResponse, ...protectedResponses(["tourist"]) } },
      delete: { tags: ["Itineraries"], summary: "Hapus itinerary", description: roleDescription(["tourist"]), security: sessionSecurity, responses: { 204: { description: "Itinerary dihapus." }, 404: errorResponse, ...protectedResponses(["tourist"]) } },
    },
    "/api/v1/itineraries/{id}/stops": {
      put: { tags: ["Itineraries"], summary: "Ganti dan urutkan perhentian itinerary", description: "destinationIds adalah daftar ID destinasi published dan verified, unik, maksimal 30 item. Kirim array kosong untuk menghapus semua perhentian. Role: tourist.", security: sessionSecurity, parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], requestBody: jsonBody({ type: "object", properties: { destinationIds: { type: "array", maxItems: 30, uniqueItems: true, items: { type: "string", maxLength: 36 } } }, required: ["destinationIds"] }), responses: { 200: jsonResponse("Urutan perhentian diperbarui.", { type: "object", properties: { updated: { type: "boolean" }, stopCount: { type: "integer" } } }), 400: errorResponse, 404: errorResponse, 413: errorResponse, 422: errorResponse, ...protectedResponses(["tourist"]) } },
    },
    "/api/v1/staff/destinations": {
      get: { tags: ["Staff"], summary: "Daftar semua destinasi untuk staf", description: roleDescription(["tourism_officer", "system_admin"]), security: sessionSecurity, responses: { 200: jsonResponse("Destinasi termasuk yang belum terbit atau sudah diarsipkan.", { type: "object", properties: { items: { type: "array", items: { type: "object" } } } }), ...protectedResponses(["tourism_officer", "system_admin"]) } },
      post: { tags: ["Staff"], summary: "Buat destinasi terverifikasi", description: `${roleDescription(["tourism_officer", "system_admin"])} Data yang dibuat staf langsung berstatus published dan verified.`, security: sessionSecurity, requestBody: jsonBody({ $ref: "#/components/schemas/DestinationWrite" }), responses: { 201: jsonResponse("Destinasi dibuat dan diterbitkan.", { type: "object", properties: { id: { type: "string", format: "uuid" }, status: { const: "published" }, verification: { const: "verified" } } }), 400: errorResponse, 409: errorResponse, ...protectedResponses(["tourism_officer", "system_admin"]) } },
    },
    "/api/v1/staff/destinations/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
      put: { tags: ["Staff"], summary: "Ganti data destinasi", description: `${roleDescription(["tourism_officer", "system_admin"])} Body destinasi bersifat lengkap.`, security: sessionSecurity, requestBody: jsonBody({ $ref: "#/components/schemas/DestinationWrite" }), responses: { 200: jsonResponse("Destinasi diperbarui.", { type: "object", properties: { id: { type: "string" }, status: { const: "published" }, verification: { const: "verified" } } }), 400: errorResponse, 404: errorResponse, 409: errorResponse, ...protectedResponses(["tourism_officer", "system_admin"]) } },
      delete: { tags: ["Staff"], summary: "Arsipkan destinasi", description: `${roleDescription(["tourism_officer", "system_admin"])} Pengarsipan bersifat lunak: data tidak dihapus permanen dan tidak muncul di katalog publik.`, security: sessionSecurity, responses: { 204: { description: "Destinasi diarsipkan." }, 404: errorResponse, ...protectedResponses(["tourism_officer", "system_admin"]) } },
    },
    "/api/v1/management/destination-managers": {
      post: { tags: ["Destination Management"], summary: "Tugaskan pengelola ke destinasi", description: roleDescription(["tourism_officer", "system_admin"]), security: sessionSecurity, requestBody: jsonBody({ type: "object", properties: { userId: { type: "string", format: "uuid" }, destinationId: { type: "string", format: "uuid" } }, required: ["userId", "destinationId"] }), responses: { 200: jsonResponse("Penugasan tersimpan.", { type: "object", properties: { assigned: { type: "boolean" } } }), 400: errorResponse, 404: errorResponse, ...protectedResponses(["tourism_officer", "system_admin"]) } },
    },
    "/api/v1/management/change-requests": {
      get: { tags: ["Destination Management"], summary: "Daftar permintaan perubahan", description: `Pengelola hanya melihat permintaan miliknya; staf melihat permintaan untuk ditinjau. ${roleDescription(["destination_manager", "tourism_officer", "system_admin"])} Status default pending.`, security: sessionSecurity, parameters: [{ name: "status", in: "query", schema: { type: "string", enum: ["pending", "approved", "rejected", "all"], default: "pending" } }], responses: { 200: jsonResponse("Daftar maksimal 100 permintaan.", { type: "object", properties: { items: { type: "array", items: { type: "object" } } } }), 400: errorResponse, ...protectedResponses(["destination_manager", "tourism_officer", "system_admin"]) } },
      post: { tags: ["Destination Management"], summary: "Ajukan destinasi baru atau perubahan", description: "Role destination_manager. Untuk perubahan, destinationId harus mengacu ke destinasi yang ditugaskan ke akun ini. Untuk usulan baru, kirim destinationId null atau hilangkan field.", security: sessionSecurity, requestBody: jsonBody({ type: "object", properties: { destinationId: { type: ["string", "null"], format: "uuid" }, proposedData: { $ref: "#/components/schemas/DestinationWrite" } }, required: ["proposedData"] }), responses: { 201: jsonResponse("Usulan menunggu peninjauan staf.", { type: "object", properties: { id: { type: "string", format: "uuid" }, status: { const: "pending" } } }), 400: errorResponse, 404: errorResponse, ...protectedResponses(["destination_manager"]) } },
    },
    "/api/v1/management/change-requests/{id}": {
      patch: { tags: ["Destination Management"], summary: "Setujui atau tolak usulan", description: `${roleDescription(["tourism_officer", "system_admin"])} Pengaju tidak dapat meninjau usulannya sendiri. Persetujuan menerbitkan data ke direktori publik.`, security: sessionSecurity, parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], requestBody: jsonBody({ type: "object", properties: { decision: { type: "string", enum: ["approve", "reject"] }, reviewNote: { type: ["string", "null"], maxLength: 1000 } }, required: ["decision"] }), responses: { 200: jsonResponse("Permintaan ditinjau.", { type: "object", properties: { requestId: { type: "string" }, destinationId: { type: ["string", "null"] }, status: { type: "string", enum: ["approved", "rejected"] } } }), 400: errorResponse, 404: errorResponse, 409: errorResponse, ...protectedResponses(["tourism_officer", "system_admin"]) } },
    },
    "/api/v1/analytics/summary": {
      get: { tags: ["Analytics"], summary: "Ringkasan statistik pencarian dan rekomendasi", description: roleDescription(["tourism_head", "tourism_officer", "system_admin"]), security: sessionSecurity, parameters: [{ name: "days", in: "query", schema: { type: "integer", minimum: 1, maximum: 365, default: 30 } }], responses: { 200: jsonResponse("Statistik dalam rentang hari yang diminta.", { $ref: "#/components/schemas/AnalyticsSummary" }), 400: errorResponse, ...protectedResponses(["tourism_head", "tourism_officer", "system_admin"]) } },
    },
    "/api/v1/admin/users": {
      get: { tags: ["System Admin"], summary: "Daftar akun", description: roleDescription(["system_admin"]), security: sessionSecurity, parameters: [{ name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } }, { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 50 } }], responses: { 200: jsonResponse("Halaman akun.", { type: "object", properties: { items: { type: "array", items: { $ref: "#/components/schemas/User" } }, page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" } } }), 400: errorResponse, ...protectedResponses(["system_admin"]) } },
      post: { tags: ["System Admin"], summary: "Buat akun internal atau wisatawan", description: `${roleDescription(["system_admin"])} Gunakan endpoint ini untuk membuat role internal; pendaftaran publik hanya menghasilkan tourist.`, security: sessionSecurity, requestBody: jsonBody({ type: "object", properties: { fullName: { type: "string", minLength: 1, maxLength: 160 }, email: { type: "string", format: "email", maxLength: 254 }, password: { type: "string", minLength: 12, maxLength: 128 }, role: { $ref: "#/components/schemas/UserRole" } }, required: ["fullName", "email", "password", "role"] }), responses: { 201: jsonResponse("Akun dibuat.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } }), 400: errorResponse, 409: errorResponse, ...protectedResponses(["system_admin"]) } },
    },
    "/api/v1/admin/users/{id}": {
      patch: { tags: ["System Admin"], summary: "Ubah role, status, atau password akun", description: "Sertakan satu atau beberapa field. Perubahan role/status/reset password mencabut sesi akun. Admin aktif terakhir tidak dapat dinonaktifkan atau diturunkan rolenya.", security: sessionSecurity, parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }], requestBody: jsonBody({ type: "object", minProperties: 1, properties: { role: { $ref: "#/components/schemas/UserRole" }, status: { type: "string", enum: ["active", "disabled"] }, password: { type: "string", minLength: 12, maxLength: 128 } } }), responses: { 200: jsonResponse("Akun diperbarui.", { type: "object", properties: { user: { type: "object" } } }), 400: errorResponse, 404: errorResponse, 409: errorResponse, ...protectedResponses(["system_admin"]) } },
    },
    "/api/v1/admin/audit-logs": {
      get: { tags: ["System Admin"], summary: "Lihat log audit", description: roleDescription(["system_admin"]), security: sessionSecurity, parameters: [{ name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } }, { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 50 } }], responses: { 200: jsonResponse("Halaman log audit.", { type: "object", properties: { items: { type: "array", items: { type: "object" } }, page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" } } }), 400: errorResponse, ...protectedResponses(["system_admin"]) } },
    },
    "/api/v1/admin/system/health": {
      get: { tags: ["System Admin"], summary: "Lihat kesehatan layanan dan penggunaan memori", description: roleDescription(["system_admin"]), security: sessionSecurity, responses: { 200: jsonResponse("Aplikasi dan database aktif.", { type: "object", properties: { status: { const: "ok" }, database: { const: "ok" }, uptimeSeconds: { type: "integer" }, nodeVersion: { type: "string" }, memoryBytes: { type: "object" } } }), ...protectedResponses(["system_admin"]) } },
    },
    "/api/v1/admin/map-integrations": {
      get: {
        tags: ["System Admin"],
        summary: "Lihat penyedia peta yang dikonfigurasi",
        description: "Hanya metadata penyedia/waktu perubahan yang dikembalikan; kunci API tidak pernah dikirim pada response.",
        security: sessionSecurity,
        responses: {
          200: jsonResponse("Daftar integrasi tanpa kunci rahasia.", {
            type: "object",
            properties: {
              items: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    provider: { type: "string", enum: ["google_maps", "mapbox"] },
                    updatedAt: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          }),
          ...protectedResponses(["system_admin"]),
        },
      },
      put: {
        tags: ["System Admin"],
        summary: "Simpan kunci API peta terenkripsi",
        description: "Perlu APP_ENCRYPTION_KEY 64 karakter hex di environment server. Kunci API dienkripsi AES-256-GCM.",
        security: sessionSecurity,
        requestBody: jsonBody({
          type: "object",
          properties: {
            provider: { type: "string", enum: ["google_maps", "mapbox"] },
            apiKey: { type: "string", minLength: 8, maxLength: 512 },
          },
          required: ["provider", "apiKey"],
        }),
        responses: {
          200: jsonResponse("Kunci disimpan; response tidak mengandung nilai kunci.", {
            type: "object",
            properties: { provider: { type: "string" }, configured: { type: "boolean" } },
          }),
          400: errorResponse,
          ...protectedResponses(["system_admin"]),
        },
      },
    },
  },
} as const;
