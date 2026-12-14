"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  MapPin,
  Search,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  AddToItineraryModal,
  DestinationCard,
  DestinationImage,
} from "@/components/destination-card";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/ui/reveal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  api,
  type Destination,
  type DestinationCategory,
} from "@/lib/api";
import { formatDuration, formatIdr, formatShortAddress, safeParseJson } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedForItinerary, setSelectedForItinerary] =
    useState<Destination | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [destRes, catRes] = await Promise.all([
        api.destinations.list({ limit: 24 }),
        api.categories.list(),
      ]);
      setDestinations(destRes.items);
      setCategories(catRes.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server JogjaLoka."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    if (kindFilter !== "all") params.set("kind", kindFilter);
    const qs = params.toString();
    router.push(`/destinations${qs ? `?${qs}` : ""}`);
  };

  const featured =
    destinations.find(
      (d) => safeParseJson<string[]>(d.photoUrls, []).length > 0
    ) ?? destinations[0];
  const alternatives = destinations.filter((d) => d.isAlternative).slice(0, 3);
  const villages = destinations
    .filter((d) => d.kind === "tourism_village")
    .slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E7E5E0] bg-[#F4EEE4]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16 lg:px-8">
            <Reveal className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9A3412]">
                Dinas Pariwisata Kota Yogyakarta
              </p>
              <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-[#1C1917] sm:text-5xl">
                Jelajahi Pusaka dan Sudut Tenang Yogyakarta
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#6B655E] sm:text-lg">
                Temukan cagar budaya, desa wisata, hingga destinasi alternatif
                terverifikasi untuk rencana perjalanan yang lebih bermakna.
              </p>

              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col gap-2.5 rounded-xl border border-[#E7E5E0] bg-white p-2 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948B]"
                    strokeWidth={1.6}
                  />
                  <Input
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Cari Taman Sari, Kotagede, atau desa wisata..."
                    className="border-0 pl-9 focus-visible:ring-0"
                  />
                </div>
                <div className="sm:w-44">
                  <Select value={kindFilter} onValueChange={setKindFilter}>
                    <SelectTrigger className="border-0 bg-[#FAF9F6]">
                      <SelectValue placeholder="Semua Jenis" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Jenis</SelectItem>
                      <SelectItem value="attraction">Objek Wisata</SelectItem>
                      <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" size="lg" className="sm:px-6">
                  Jelajahi
                </Button>
              </form>
            </Reveal>

            <Reveal className="lg:col-span-5" delay={0.12}>
              {loading ? (
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
              ) : (
                <Link
                  href="/destinations/taman-sari-yogyakarta"
                  className="group relative block overflow-hidden rounded-2xl border border-white/70 bg-[#e7dccb] shadow-[0_18px_45px_rgba(74,54,34,.12)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <img
                      src="/images/taman-sari-yogyakarta.jpg"
                      alt="Suasana bersejarah Taman Sari Yogyakarta"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#21170f]/75 via-transparent to-[#21170f]/10" />
                    <span className="absolute left-5 top-5 rounded-full border border-white/60 bg-[#fffaf2]/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.14em] text-[#7c3d24] backdrop-blur-sm">
                      Pesona Kota Yogyakarta
                    </span>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white sm:p-6">
                      <div>
                        <p className="mb-1 text-xs font-medium text-white/75">Jelajah pusaka</p>
                        <p className="font-serif text-3xl">Taman Sari</p>
                      </div>
                      <span className="mb-1 rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-xs backdrop-blur-sm">Kota Yogyakarta</span>
                    </div>
                  </div>
                </Link>
              )}
              {loading || featured ? null : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-[#E7E5E0] bg-white p-8 text-center">
                  <MapPin className="h-8 w-8 text-[#9C948B] mb-2" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-[#1C1917]">
                    Katalog Destinasi Yogyakarta
                  </p>
                  <p className="mt-1 text-xs text-[#6B655E]">
                    Destinasi terverifikasi akan tampil di sini.
                  </p>
                </div>
              )}
            </Reveal>
          </div>
        </section>

        {error && (
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <ErrorState message={error} onRetry={loadData} />
          </section>
        )}

        {!loading && !error && destinations.length === 0 && (
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <EmptyState
              icon={Compass}
              title="Katalog Destinasi Sedang Disiapkan"
              description="Katalog destinasi sedang disiapkan. Masuk sebagai administrator untuk menambahkan destinasi pertama."
              actionLabel="Masuk Portal"
              onAction={() => router.push("/login")}
            />
          </section>
        )}

        {/* Destinasi Alternatif */}
        {(loading || alternatives.length > 0) && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] sm:text-3xl">
                  Alternatif Jauh dari Keramaian
                </h2>
                <p className="mt-1 text-sm text-[#6B655E]">
                  Pilihan tempat bernuansa autentik untuk menikmati Yogyakarta
                  dengan ritme lebih santai.
                </p>
              </div>
              <Link
                href="/destinations?kind=tourism_village"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9A3412] hover:text-[#7C2D12]"
              >
                Lihat semua alternatif
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            </div>

            {loading ? (
              <div className="grid gap-6 lg:grid-cols-12">
                <Skeleton className="h-80 rounded-xl lg:col-span-7" />
                <div className="space-y-4 lg:col-span-5">
                  <Skeleton className="h-36 rounded-xl" />
                  <Skeleton className="h-36 rounded-xl" />
                </div>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-12">
                {alternatives[0] && (
                  <div className="lg:col-span-7">
                    <DestinationCard
                      destination={alternatives[0]}
                      onAddItinerary={setSelectedForItinerary}
                    />
                  </div>
                )}
                {alternatives.length > 1 && (
                  <div className="flex flex-col gap-4 lg:col-span-5">
                    {alternatives.slice(1, 3).map((dest) => (
                      <article
                        key={dest.id}
                        className="group flex flex-1 overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-[#D6D3CD]"
                      >
                        <Link
                          href={`/destinations/${dest.slug}`}
                          className="relative w-36 shrink-0 overflow-hidden bg-muted sm:w-44"
                        >
                          <DestinationImage
                            photoUrls={dest.photoUrls}
                            name={dest.name}
                            categoryName={
                              safeParseJson<Destination["categories"]>(
                                dest.categories,
                                []
                              )[0]?.name
                            }
                            className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div className="space-y-1.5">
                            <Badge variant="sage">Alternatif Sepi</Badge>
                            <Link href={`/destinations/${dest.slug}`} className="block">
                              <h3 className="text-base font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                                {dest.name}
                              </h3>
                            </Link>
                            <p className="text-[13px] text-muted-foreground line-clamp-1">
                              {formatShortAddress(dest.address)} &bull;{" "}
                              {formatDuration(dest.visitDurationMinutes)}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-secondary pt-2.5">
                            <span className="text-sm font-semibold tabular-nums text-foreground">
                              {formatIdr(dest.ticketPriceIdr)}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => setSelectedForItinerary(dest)}
                            >
                              + Itinerary
                            </Button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Kategori */}
        <section className="border-y border-[#E7E5E0] bg-[#EEF4EB]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-7">
              <h2 className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] sm:text-3xl">
                Telusuri Berdasarkan Minat
              </h2>
              <p className="mt-1 text-sm text-[#6B655E]">
                Pilih kategori wisata sesuai minat perjalanan Anda di Yogyakarta.
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-[#6B655E]">
                Kategori wisata belum tersedia.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/destinations?category=${encodeURIComponent(cat.slug)}`}
                    className="flex items-center justify-between rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-3.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#9A3412]/40 hover:bg-[#FFF7ED]"
                  >
                    <span className="truncate">{cat.name}</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#9C948B] shrink-0"
                      strokeWidth={1.6}
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Desa Wisata */}
        {(loading || villages.length > 0) && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] sm:text-3xl">
                  Kehangatan Desa Wisata
                </h2>
                <p className="mt-1 text-sm text-[#6B655E]">
                  Kampung wisata dan sentra kriya dengan interaksi budaya lokal.
                </p>
              </div>
              <Link
                href="/destinations?kind=tourism_village"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9A3412] hover:text-[#7C2D12]"
              >
                Semua desa wisata
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            </div>

            {loading ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-72 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {villages.map((dest) => (
                  <DestinationCard
                    key={dest.id}
                    destination={dest}
                    onAddItinerary={setSelectedForItinerary}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Banner Ajak Susun Itinerary */}
        <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#E7E5E0] bg-[#F2EFE9] p-8 md:flex-row md:items-center lg:p-10">
            <div className="max-w-xl space-y-2">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
                Susun Rute Harian Tanpa Repot
              </h2>
              <p className="text-sm leading-relaxed text-[#6B655E]">
                Pilih destinasi favoritmu, atur urutan kunjungan, dan pantau
                estimasi durasi serta biaya tiket secara otomatis.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/itineraries">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.6} />
                  Mulai Susun Itinerary
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/recommendations">
                  <Sparkles className="h-4 w-4" strokeWidth={1.6} />
                  Coba Rekomendasi
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <AddToItineraryModal
        destination={selectedForItinerary}
        open={Boolean(selectedForItinerary)}
        onOpenChange={(open) => {
          if (!open) setSelectedForItinerary(null);
        }}
      />
    </div>
  );
}
