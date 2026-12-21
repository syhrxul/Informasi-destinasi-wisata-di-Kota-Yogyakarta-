import { ApiReference } from "@scalar/nextjs-api-reference";

export const GET = ApiReference({
  url: "/api/openapi.json",
  pageTitle: "Dokumentasi API Pariwisata Yogyakarta",
  theme: "purple",
  cdn: "https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.67.0",
});
