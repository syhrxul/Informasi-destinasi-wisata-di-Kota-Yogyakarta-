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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton, StatusBadge } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { formatDuration, formatIdr, resolveDestinationPhotos, safeParseJson } from "@/lib/utils";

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
  low: { label: "Sepi / Tenang", color: "#15803D" },
  medium: { label: "Sedang", color: "#B45309" },
  high: { label: "Ramai", color: "#B91C1C" },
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

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-10 w-96" />
            <Skeleton className="h-80 w-full rounded-xl" />
            <div className="grid gap-8 lg:grid-cols-12">
              <Skeleton className="lg:col-span-8 h-64 rounded-xl" />
              <Skeleton className="lg:col-span-4 h-64 rounded-xl" />
            </div>
          </div>
        ) : error || !destination ? (
          <ErrorState
            message={error ?? "Destinasi tidak ditemukan."}
            onRetry={loadDetail}
          />
        ) : (
          <div className="space-y-8">
            {/* Breadcrumb & Header */}
            <div className="space-y-3">
              <nav className="flex items-center gap-1.5 text-xs text-[#6B655E]">
                <Link href="/" className="hover:text-[#1C1917]">
                  Beranda
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link href="/destinations" className="hover:text-[#1C1917]">
                  Destinasi
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-[#1C1917] font-medium truncate">
                  {destination.name}
                </span>
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge dotColor="var(--primary)">
                  {destination.kind === "tourism_village"
                    ? "Desa Wisata"
                    : "Objek Wisata"}
                </StatusBadge>
                <StatusBadge dotColor="#15803D">Terverifikasi</StatusBadge>
                {destination.isAlternative && (
                  <StatusBadge dotColor="#15803D">Alternatif Sepi</StatusBadge>
                )}
                {popularity && (
                  <StatusBadge dotColor={popularity.color}>
                    Keramaian: {popularity.label}
                  </StatusBadge>
                )}
                {ratingStats.count > 0 && (
                  <a
                    href="#ulasan-destinasi"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-semibold text-[#B45309] transition-colors hover:bg-[#FEF3C7]"
                  >
                    <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="tabular-nums">
                      {ratingStats.average.toFixed(1).replace(".", ",")}
                    </span>
                    <span className="font-normal text-[#92400E]">
                      ({ratingStats.count} ulasan)
                    </span>
                  </a>
                )}
              </div>

              <h1 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
                {destination.name}
              </h1>

              {destination.address && (
                <p className="flex items-center gap-1.5 text-sm text-[#6B655E]">
                  <MapPin className="h-4 w-4 text-primary shrink-0" strokeWidth={1.6} />
                  <span>{destination.address}</span>
                </p>
              )}
            </div>

            {/* Editorial Photo Showcase (Single Hero or Multi-Photo Bento) */}
            {photos.length <= 1 ? (
              <button
                type="button"
                onClick={() => photos[0] && setLightboxUrl(photos[0])}
                className="group relative block aspect-[16/9] w-full overflow-hidden rounded-[26px] border border-[#E7E5E0] bg-[#1C1917] shadow-[0_24px_60px_-28px_rgba(28,25,23,0.35)] md:aspect-[21/9] cursor-pointer"
              >
                <DestinationImage
                  photoUrls={photos}
                  slug={destination.slug}
                  name={destination.name}
                  categoryName={categories[0]?.name}
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
                {photos[0] && (
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors group-hover:bg-primary">
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Perbesar foto
                  </span>
                )}
              </button>
            ) : (
              <div className="grid gap-3 md:grid-cols-12">
                <button
                  type="button"
                  onClick={() => photos[0] && setLightboxUrl(photos[0])}
                  className="group relative aspect-[16/10] overflow-hidden rounded-[22px] border border-[#E7E5E0] bg-[#F2EFE9] md:col-span-8 md:aspect-[16/9] cursor-pointer"
                >
                  <DestinationImage
                    photoUrls={photos}
                    slug={destination.slug}
                    name={destination.name}
                    categoryName={categories[0]?.name}
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </button>
                <div className="grid grid-cols-2 gap-3 md:col-span-4 md:grid-cols-1">
                  {photos.slice(1, 3).map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setLightboxUrl(url)}
                      className="group relative aspect-[16/10] overflow-hidden rounded-[22px] border border-[#E7E5E0] bg-[#F2EFE9] cursor-pointer"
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

            {/* 2 Column Content */}
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Ringkasan</TabsTrigger>
                    <TabsTrigger value="hours">Jam Buka & Fasilitas</TabsTrigger>
                    <TabsTrigger value="accessibility">Aksesibilitas</TabsTrigger>
                    <TabsTrigger value="location">Lokasi</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-5">
                    {destination.summary && (
                      <p className="text-base font-medium leading-relaxed text-[#1C1917]">
                        {destination.summary}
                      </p>
                    )}
                    <div className="prose prose-stone max-w-none text-sm leading-relaxed text-[#6B655E] whitespace-pre-line">
                      {destination.description ||
                        "Belum ada uraian lengkap untuk destinasi ini."}
                    </div>
                    {categories.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {categories.map((cat) => (
                          <Link
                            key={cat.slug}
                            href={`/destinations?category=${encodeURIComponent(
                              cat.slug
                            )}`}
                            className="rounded-md border border-[#E7E5E0] bg-white px-3 py-1 text-xs font-medium text-[#6B655E] hover:text-primary"
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="hours" className="space-y-6">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1C1917] mb-3">
                        Jam Operasional
                      </h3>
                      {Object.keys(openingHours).length === 0 ? (
                        <p className="text-sm text-[#6B655E]">
                          Informasi jam buka belum tersedia.
                        </p>
                      ) : (
                        <div className="divide-y divide-[#E7E5E0] rounded-xl border border-[#E7E5E0] bg-white">
                          {Object.entries(DAY_LABELS).map(([dayKey, label]) => {
                            const slots = openingHours[dayKey] ?? [];
                            return (
                              <div
                                key={dayKey}
                                className="flex items-center justify-between px-4 py-2.5 text-sm"
                              >
                                <span className="font-medium text-[#1C1917]">
                                  {label}
                                </span>
                                <span className="font-mono text-xs text-[#6B655E]">
                                  {slots.length > 0
                                    ? slots
                                        .map((s) => `${s.open} - ${s.close}`)
                                        .join(", ")
                                    : "Tutup / Tidak tercatat"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#1C1917] mb-3">
                        Fasilitas Tersedia
                      </h3>
                      {facilities.length === 0 ? (
                        <p className="text-sm text-[#6B655E]">
                          Belum ada daftar fasilitas yang dicatat.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {facilities.map((fac) => (
                            <span
                              key={fac}
                              className="rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917]"
                            >
                              {fac}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="accessibility" className="space-y-4">
                    <h3 className="text-sm font-semibold text-[#1C1917]">
                      Fitur Aksesibilitas Lokasi
                    </h3>
                    {accessibility.length === 0 ? (
                      <p className="text-sm text-[#6B655E]">
                        Informasi aksesibilitas belum ditambahkan.
                      </p>
                    ) : (
                      <ul className="grid gap-2.5 sm:grid-cols-2">
                        {accessibility.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2.5 rounded-lg border border-[#E7E5E0] bg-white px-3.5 py-2.5 text-sm text-[#1C1917]"
                          >
                            <CheckCircle2
                              className="h-4 w-4 text-[#15803D] shrink-0"
                              strokeWidth={1.75}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </TabsContent>

                  <TabsContent value="location" className="space-y-4">
                    {destination.latitude !== null &&
                    destination.longitude !== null ? (
                      <>
                        <MapView
                          markers={[
                            {
                              id: destination.id,
                              slug: destination.slug,
                              name: destination.name,
                              latitude: destination.latitude,
                              longitude: destination.longitude,
                              ticketPriceIdr: destination.ticketPriceIdr,
                            },
                          ]}
                          highlightedId={destination.id}
                          heightClassName="h-[340px]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E5E0] bg-white p-4">
                          <span className="font-mono text-xs text-[#6B655E]">
                            {destination.latitude}, {destination.longitude}
                          </span>
                          <Button asChild variant="outline" size="sm">
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${destination.latitude},${destination.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Buka di Google Maps
                              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </a>
                          </Button>
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-[#6B655E]">
                        Koordinat lokasi belum tersedia untuk destinasi ini.
                      </p>
                    )}
                  </TabsContent>
                </Tabs>

                <div className="mt-10">
                  <DestinationReviews
                    slug={destination.slug}
                    destinationName={destination.name}
                  />
                </div>
              </div>

              {/* Sticky Utility Card */}
              <div className="lg:col-span-4">
                <Card className="sticky top-24">
                  <CardHeader className="pb-4">
                    <CardTitle>Informasi Kunjungan</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <Separator />
                    <div className="space-y-3.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Ticket className="h-4 w-4" strokeWidth={1.6} />
                          Tiket Masuk
                        </span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {formatIdr(destination.ticketPriceIdr)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" strokeWidth={1.6} />
                          Estimasi Kunjungan
                        </span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {formatDuration(destination.visitDurationMinutes)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Users className="h-4 w-4" strokeWidth={1.6} />
                          Tingkat Keramaian
                        </span>
                        <span className="font-medium text-foreground">
                          {popularity ? popularity.label : "Belum tercatat"}
                        </span>
                      </div>
                    </div>
                    <Separator />

                    {(() => {
                      const saved = isSaved(destination.id);
                      return (
                        <Button
                          size="lg"
                          disabled={saved}
                          className={
                            saved
                              ? "w-full border border-[#D6D3CD] bg-[#E7E5E0] text-[#78716C] opacity-100 cursor-not-allowed hover:bg-[#E7E5E0]"
                              : "w-full"
                          }
                          onClick={() => !saved && setItineraryModalOpen(true)}
                        >
                          {saved ? (
                            <>
                              <Check className="h-4 w-4" strokeWidth={2} />
                              Sudah di Rencana Perjalanan
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" strokeWidth={1.75} />
                              Tambahkan ke Rencana Perjalanan
                            </>
                          )}
                        </Button>
                      );
                    })()}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <Dialog
        open={Boolean(lightboxUrl)}
        onOpenChange={(open) => !open && setLightboxUrl(null)}
      >
        <DialogContent className="max-w-3xl p-2">
          <DialogHeader className="sr-only">
            <DialogTitle>Pratinjau Foto</DialogTitle>
          </DialogHeader>
          {lightboxUrl && (
            <img
              src={lightboxUrl}
              alt={destination?.name ?? "Foto destinasi"}
              className="max-h-[80vh] w-full rounded-lg object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      <AddToItineraryModal
        destination={destination}
        open={itineraryModalOpen}
        onOpenChange={setItineraryModalOpen}
      />
    </div>
  );
}
