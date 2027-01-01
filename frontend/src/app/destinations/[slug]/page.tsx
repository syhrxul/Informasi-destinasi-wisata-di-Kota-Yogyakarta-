"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Ticket,
  Users,
  ExternalLink,
  Plus,
  Check,
  CheckCircle2,
  ChevronRight,
  Star,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  AddToItineraryModal,
  DestinationImage,
} from "@/components/destination-card";
import { DestinationReviews } from "@/components/destination-reviews";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import { getReviewStats, REVIEWS_EVENT } from "@/lib/reviews";
import { MapView } from "@/components/map-view";
import { ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  api,
  type Destination,
  type OpeningHoursMap,
} from "@/lib/api";
import {
  cn,
  formatDuration,
  formatIdr,
  resolveDestinationPhotos,
  safeParseJson,
} from "@/lib/utils";

const DAY_LABELS: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

const POPULARITY_MAP = {
  low: { label: "Sepi / Tenang", bg: "bg-[#2F5D3A] text-[#FAF8F4]" },
  medium: { label: "Sedang", bg: "bg-[#A15C07] text-[#FAF8F4]" },
  high: { label: "Ramai", bg: "bg-[#9A3412] text-[#FAF8F4]" },
};

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { isSaved } = useItineraryTracker();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [itineraryModalOpen, setItineraryModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"info" | "hours" | "facilities">("info");
  const [ratingStats, setRatingStats] = useState(() => getReviewStats(slug));

  useEffect(() => {
    const sync = () => setRatingStats(getReviewStats(slug));
    sync();
    window.addEventListener(REVIEWS_EVENT, sync);
    return () => window.removeEventListener(REVIEWS_EVENT, sync);
  }, [slug]);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.destinations.getBySlug(slug);
      setDestination(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail destinasi."
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const photos = resolveDestinationPhotos(destination?.photoUrls, destination?.slug);
  const facilities = safeParseJson<string[]>(destination?.facilities, []);
  const accessibility = safeParseJson<string[]>(
    destination?.accessibilityFeatures,
    []
  );
  const openingHours = safeParseJson<OpeningHoursMap>(
    destination?.openingHours,
    {}
  );
  const categories = safeParseJson<Destination["categories"]>(
    destination?.categories,
    []
  );

  const popularity = destination?.popularityLevel
    ? POPULARITY_MAP[destination.popularityLevel]
    : null;
  const saved = destination ? isSaved(destination.id) : false;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <Navbar />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-12"
      >
        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-10 w-96" />
            <Skeleton className="h-96 w-full rounded-2xl" />
            <div className="grid gap-8 lg:grid-cols-12">
              <Skeleton className="lg:col-span-8 h-64 rounded-2xl" />
              <Skeleton className="lg:col-span-4 h-64 rounded-2xl" />
            </div>
          </div>
        ) : error || !destination ? (
          <ErrorState
            message={error ?? "Destinasi tidak ditemukan."}
            onRetry={loadDetail}
          />
        ) : (
          <div className="space-y-8">
            {/* Breadcrumb & Judul */}
            <div className="space-y-4">
              <nav className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#3F3A34]">
                <Link href="/" className="hover:text-[#9A3412]">
                  Beranda
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-[#8A8278]" />
                <Link href="/destinations" className="hover:text-[#9A3412]">
                  Destinasi
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-[#8A8278]" />
                <span className="text-[#181614] truncate">{destination.name}</span>
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#9A3412] px-3 py-1 text-xs font-bold text-[#FAF8F4]">
                  {destination.kind === "tourism_village"
                    ? "Desa Wisata"
                    : "Objek Wisata"}
                </span>
                <span className="rounded-lg bg-[#181614] px-3 py-1 text-xs font-bold text-[#FAF8F4]">
                  Terverifikasi
                </span>
                {destination.isAlternative && (
                  <span className="rounded-lg bg-[#2F5D3A] px-3 py-1 text-xs font-bold text-[#FAF8F4]">
                    Alternatif Sepi
                  </span>
                )}
                {popularity && (
                  <span className={cn("rounded-lg px-3 py-1 text-xs font-bold", popularity.bg)}>
                    Keramaian: {popularity.label}
                  </span>
                )}
                {ratingStats.count > 0 && (
                  <a
                    href="#ulasan-destinasi"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9A441] bg-white px-3 py-1 text-xs font-bold text-[#181614] shadow-xs hover:bg-[#FAF0E8]"
                  >
                    <Star className="h-3.5 w-3.5 fill-[#D9A441] text-[#D9A441]" />
                    <span className="tabular-nums">
                      {ratingStats.average.toFixed(1).replace(".", ",")}
                    </span>
                    <span className="font-medium text-[#3F3A34]">
                      ({ratingStats.count} ulasan)
                    </span>
                  </a>
                )}
              </div>

              <h1 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-5xl">
                {destination.name}
              </h1>

              {destination.address && (
                <p className="flex items-center gap-2 text-sm font-medium text-[#3F3A34]">
                  <MapPin className="h-4 w-4 text-[#9A3412] shrink-0" strokeWidth={2} />
                  <span>{destination.address}</span>
                </p>
              )}
            </div>

            {/* Galeri Foto Timbul */}
            {photos.length <= 1 ? (
              <button
                type="button"
                onClick={() => photos[0] && setLightboxUrl(photos[0])}
                className="panel-elevated group relative block aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#181614] md:aspect-[21/9] cursor-pointer"
              >
                <DestinationImage
                  photoUrls={photos}
                  slug={destination.slug}
                  name={destination.name}
                  categoryName={categories[0]?.name}
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                {photos[0] && (
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-xl bg-[#181614]/85 px-4 py-2 text-xs font-bold text-[#FAF8F4] shadow-lg transition-colors group-hover:bg-[#9A3412]">
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                    Perbesar foto
                  </span>
                )}
              </button>
            ) : (
              <div className="grid gap-4 md:grid-cols-12">
                <button
                  type="button"
                  onClick={() => photos[0] && setLightboxUrl(photos[0])}
                  className="panel-elevated group relative aspect-[16/10] overflow-hidden rounded-2xl md:col-span-8 md:aspect-[16/9] cursor-pointer"
                >
                  <DestinationImage
                    photoUrls={photos}
                    slug={destination.slug}
                    name={destination.name}
                    categoryName={categories[0]?.name}
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </button>
                <div className="grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1">
                  {photos.slice(1, 3).map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setLightboxUrl(url)}
                      className="panel-elevated group relative aspect-[16/10] overflow-hidden rounded-2xl cursor-pointer"
                    >
                      <img
                        src={url}
                        alt={`${destination.name} ${idx + 2}`}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Konten Utama (Kiri) + Ringkasan Sticky (Kanan) */}
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-8">
                {/* Tab Blok Solid Kontras Tinggi (satu baris swipeable di HP) */}
                <div className="panel-elevated rounded-2xl p-5 sm:p-8">
                  <div className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#EAE4D9] px-1 pb-4 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-5">
                    {[
                      { id: "info" as const, label: "Tentang" },
                      { id: "hours" as const, label: "Jam Buka" },
                      { id: "facilities" as const, label: "Fasilitas & Akses" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "shrink-0 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer",
                          activeTab === tab.id
                            ? "bg-[#9A3412] text-[#FAF8F4] shadow-[0_6px_16px_-6px_rgba(154,52,18,0.45)]"
                            : "border border-[#CFC7B9] bg-[#FAF8F4] text-[#181614] hover:border-[#9A3412]/50 hover:bg-white"
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {activeTab === "info" && (
                    <div className="mt-6 space-y-5">
                      {destination.summary && (
                        <p className="font-serif text-xl leading-snug text-[#181614]">
                          {destination.summary}
                        </p>
                      )}
                      {destination.description && (
                        <p className="text-[15px] leading-relaxed text-[#3F3A34] whitespace-pre-line">
                          {destination.description}
                        </p>
                      )}
                      {categories.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {categories.map((cat) => (
                            <Link
                              key={cat.slug}
                              href={`/destinations?category=${encodeURIComponent(cat.slug)}`}
                              className="rounded-lg border border-[#CFC7B9] bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#181614] hover:border-[#9A3412] hover:bg-[#9A3412] hover:text-[#FAF8F4] transition-colors"
                            >
                              {cat.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "hours" && (
                    <div className="mt-6">
                      {Object.keys(openingHours).length === 0 ? (
                        <p className="text-sm font-medium text-[#3F3A34]">
                          Informasi jam operasional belum tersedia.
                        </p>
                      ) : (
                        <dl className="divide-y divide-[#EAE4D9]">
                          {Object.entries(DAY_LABELS).map(([key, label]) => {
                            const intervals = openingHours[key] ?? [];
                            return (
                              <div
                                key={key}
                                className="flex items-center justify-between py-3 text-sm"
                              >
                                <dt className="font-bold text-[#181614]">{label}</dt>
                                <dd className="font-medium tabular-nums text-[#3F3A34]">
                                  {intervals.length > 0
                                    ? intervals
                                        .map((i) => `${i.open} – ${i.close} WIB`)
                                        .join(", ")
                                    : "Tutup"}
                                </dd>
                              </div>
                            );
                          })}
                        </dl>
                      )}
                    </div>
                  )}

                  {activeTab === "facilities" && (
                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#E6E0D6] bg-[#FAF8F4] p-5">
                        <h3 className="text-sm font-bold text-[#181614]">
                          Fasilitas Umum
                        </h3>
                        {facilities.length === 0 ? (
                          <p className="mt-2 text-sm text-[#3F3A34]">
                            Belum ada data fasilitas.
                          </p>
                        ) : (
                          <ul className="mt-3 space-y-2">
                            {facilities.map((f) => (
                              <li
                                key={f}
                                className="flex items-center gap-2 text-sm font-medium text-[#181614]"
                              >
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-[#2F5D3A]"
                                  strokeWidth={2}
                                />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="rounded-xl border border-[#E6E0D6] bg-[#FAF8F4] p-5">
                        <h3 className="text-sm font-bold text-[#181614]">
                          Aksesibilitas
                        </h3>
                        {accessibility.length === 0 ? (
                          <p className="mt-2 text-sm text-[#3F3A34]">
                            Belum ada data aksesibilitas khusus.
                          </p>
                        ) : (
                          <ul className="mt-3 space-y-2">
                            {accessibility.map((a) => (
                              <li
                                key={a}
                                className="flex items-center gap-2 text-sm font-medium text-[#181614]"
                              >
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-[#9A3412]"
                                  strokeWidth={2}
                                />
                                <span>{a}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Rating Bintang 1-5 & Komentar */}
                <DestinationReviews
                  slug={destination.slug}
                  destinationName={destination.name}
                />
              </div>

              {/* Sidebar Kanan Sticky — Info Tiket, Aksi Rencana & Peta */}
              <aside className="space-y-6 lg:col-span-4">
                <div className="panel-elevated sticky top-24 space-y-5 rounded-2xl p-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#3F3A34]">
                      Tarif Tiket Masuk
                    </p>
                    <p className="mt-1 font-serif text-3xl font-normal tabular-nums text-[#181614]">
                      {formatIdr(destination.ticketPriceIdr)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-y border-[#EAE4D9] py-4 text-sm">
                    <div className="rounded-xl bg-[#FAF8F4] p-3">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#3F3A34]">
                        <Clock className="h-3.5 w-3.5 text-[#9A3412]" />
                        Durasi
                      </span>
                      <p className="mt-1 font-bold text-[#181614] tabular-nums">
                        {formatDuration(destination.visitDurationMinutes)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF8F4] p-3">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#3F3A34]">
                        <Users className="h-3.5 w-3.5 text-[#9A3412]" />
                        Suasana
                      </span>
                      <p className="mt-1 font-bold text-[#181614]">
                        {popularity?.label ?? "Terbuka"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={saved}
                    aria-disabled={saved}
                    onClick={() => !saved && setItineraryModalOpen(true)}
                    className={cn(
                      "flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors",
                      saved
                        ? "border border-[#C7C2B9] bg-[#D4D0C8] text-[#7D7870] shadow-none cursor-not-allowed select-none"
                        : "bg-[#9A3412] text-[#FAF8F4] shadow-[0_10px_24px_-8px_rgba(154,52,18,0.55)] hover:bg-[#7C2D12] active:bg-[#5B1F0B] cursor-pointer"
                    )}
                  >
                    {saved ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={2.4} />
                        <span>Sudah di Rencana Perjalanan</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" strokeWidth={2.4} />
                        <span>Tambah ke Rencana Perjalanan</span>
                      </>
                    )}
                  </button>

                  {destination.latitude !== null && destination.longitude !== null && (
                    <div className="space-y-2.5 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#3F3A34]">
                          Lokasi di Peta
                        </span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${destination.latitude},${destination.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#9A3412] hover:underline"
                        >
                          <span>Google Maps</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="overflow-hidden rounded-xl border border-[#DFD8CC]">
                        <MapView
                          markers={[
                            {
                              id: destination.id,
                              slug: destination.slug,
                              name: destination.name,
                              latitude: Number(destination.latitude),
                              longitude: Number(destination.longitude),
                              ticketPriceIdr: destination.ticketPriceIdr,
                              photoUrl: photos[0],
                            },
                          ]}
                          heightClassName="h-52"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-medium text-[#3F3A34]">
                    <Ticket className="h-4 w-4 shrink-0 text-[#9A3412]" />
                    <span>
                      Tarif &amp; jam buka mengacu pada data resmi pengelola destinasi.
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <AddToItineraryModal
        destination={destination}
        open={itineraryModalOpen}
        onOpenChange={setItineraryModalOpen}
      />

      <Dialog open={Boolean(lightboxUrl)} onOpenChange={() => setLightboxUrl(null)}>
        <DialogContent className="max-w-4xl p-2 bg-[#181614] border-white/15">
          <DialogHeader className="sr-only">
            <DialogTitle>Foto {destination?.name}</DialogTitle>
          </DialogHeader>
          {lightboxUrl && (
            <img
              src={lightboxUrl}
              alt={destination?.name ?? "Foto destinasi"}
              className="max-h-[82vh] w-full rounded-lg object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
