"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  Map as MapIcon,
  List,
  Search,
  X,
  ArrowUpDown,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";
import {
  AddToItineraryModal,
  DestinationCard,
} from "@/components/destination-card";
import { MapView, type MapMarkerItem } from "@/components/map-view";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
  type DestinationKind,
} from "@/lib/api";
import { cn, resolveDestinationPhotos } from "@/lib/utils";

const ACCESSIBILITY_OPTIONS = [
  "Jalur kursi roda",
  "Toilet disabilitas",
  "Parkir ramah lansia",
  "Pemandu lokal",
];

function DestinationsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [kind, setKind] = useState<string>(searchParams.get("kind") ?? "all");
  const [onlyAlternative, setOnlyAlternative] = useState(
    searchParams.get("is_alternative") === "true"
  );
  const [popularityFilter, setPopularityFilter] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [accessibilityFilter, setAccessibilityFilter] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedForItinerary, setSelectedForItinerary] =
    useState<Destination | null>(null);

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const maxPrice =
        priceRange === "free"
          ? 0
          : priceRange === "25k"
          ? 25000
          : priceRange === "50k"
          ? 50000
          : undefined;

      const [destRes, catRes] = await Promise.all([
        api.destinations.list({
          q: q.trim() || undefined,
          category: category || undefined,
          kind: kind !== "all" ? (kind as DestinationKind) : undefined,
          maxPrice,
          accessibility: accessibilityFilter || undefined,
          limit: 50,
        }),
        api.categories.list(),
      ]);
      setDestinations(destRes.items);
      setTotal(destRes.total);
      setCategories(catRes.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat katalog destinasi."
      );
    } finally {
      setLoading(false);
    }
  }, [q, category, kind, priceRange, accessibilityFilter]);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  const filteredItems = useMemo(() => {
    let items = [...destinations];
    if (onlyAlternative) {
      items = items.filter((d) => d.isAlternative);
    }
    if (popularityFilter !== "all") {
      items = items.filter((d) => d.popularityLevel === popularityFilter);
    }
    if (sortBy === "price_asc") {
      items.sort((a, b) => (a.ticketPriceIdr ?? 0) - (b.ticketPriceIdr ?? 0));
    } else if (sortBy === "duration_asc") {
      items.sort(
        (a, b) =>
          (a.visitDurationMinutes ?? 9999) - (b.visitDurationMinutes ?? 9999)
      );
    } else if (sortBy === "name") {
      items.sort((a, b) => a.name.localeCompare(b.name, "id"));
    } else {
      items.sort((a, b) => {
        const aHasPhoto = resolveDestinationPhotos(a.photoUrls, a.slug).length > 0 ? 1 : 0;
        const bHasPhoto = resolveDestinationPhotos(b.photoUrls, b.slug).length > 0 ? 1 : 0;
        if (bHasPhoto !== aHasPhoto) return bHasPhoto - aHasPhoto;
        return a.name.localeCompare(b.name, "id");
      });
    }
    return items;
  }, [destinations, onlyAlternative, popularityFilter, sortBy]);

  const mapMarkers: MapMarkerItem[] = useMemo(
    () =>
      filteredItems
        .filter((d) => d.latitude !== null && d.longitude !== null)
        .map((d) => ({
          id: d.id,
          slug: d.slug,
          name: d.name,
          latitude: d.latitude as number,
          longitude: d.longitude as number,
          ticketPriceIdr: d.ticketPriceIdr,
          photoUrl: resolveDestinationPhotos(d.photoUrls, d.slug)[0],
        })),
    [filteredItems]
  );

  const hasActiveFilters = Boolean(
    q.trim() ||
      category ||
      kind !== "all" ||
      onlyAlternative ||
      popularityFilter !== "all" ||
      priceRange !== "all" ||
      accessibilityFilter
  );

  const resetFilters = () => {
    setQ("");
    setCategory("");
    setKind("all");
    setOnlyAlternative(false);
    setPopularityFilter("all");
    setPriceRange("all");
    setAccessibilityFilter("");
    router.replace("/destinations");
  };

  const isAllActive = !category && kind === "all" && !onlyAlternative;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <Navbar />

      {/* Header Katalog + Bilah Filter Blok Solid (Kontras Tinggi) */}
      <section className="relative overflow-hidden border-b border-[#DFD8CC] bg-[#F2EEE6]">
        <BatikBandTexture pattern="parang" tone="stone" />
        <WayangFigure
          figure="arjuna"
          tone="paper"
          flip
          className="-right-4 top-0 h-[150px] w-[120px] opacity-80 lg:-top-4 lg:h-[270px] lg:w-[220px] lg:opacity-100"
        />
        <BatikSectionDivider className="absolute inset-x-0 bottom-0" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-4xl">
                Jelajahi Destinasi Yogyakarta
              </h1>
              <p className="mt-1.5 text-[15px] text-[#3F3A34]">
                Pilih kategori atau cari nama tempat untuk melihat posisi di peta,
                tarif tiket resmi, dan langsung simpan ke rencana perjalanan.
              </p>
            </div>

            {/* Kotak pencarian timbul */}
            <div className="flex w-full max-w-md items-center gap-2 rounded-xl border border-[#CFC7B9] bg-white px-3.5 py-2 shadow-[0_6px_18px_-8px_rgba(24,22,20,0.16)] focus-within:border-[#9A3412]">
              <Search className="h-4 w-4 shrink-0 text-[#3F3A34]" strokeWidth={2} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari Taman Sari, Kotagede, museum..."
                className="w-full bg-transparent text-sm font-medium text-[#181614] placeholder:text-[#6B655E] focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Hapus pencarian"
                  className="rounded-md p-1 text-[#3F3A34] hover:bg-[#F2EEE6] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Baris Filter — Di HP satu baris swipeable agar kartu langsung terlihat, di Desktop rapi penuh */}
          <div className="mt-5 flex flex-col gap-3 lg:mt-6 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
            <div className="-mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 no-scrollbar md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              <button
                type="button"
                onClick={() => {
                  setCategory("");
                  setKind("all");
                  setOnlyAlternative(false);
                }}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                  isAllActive
                    ? "bg-[#9A3412] text-[#FAF8F4] shadow-[0_6px_16px_-6px_rgba(154,52,18,0.5)]"
                    : "border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_2px_6px_rgba(24,22,20,0.06)] hover:border-[#9A3412]/50 hover:bg-[#FAF8F4]"
                )}
              >
                Semua Destinasi
              </button>

              {categories
                .filter((cat) => cat.slug !== "desa-wisata")
                .map((cat) => {
                  const selected = category === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() =>
                        setCategory((prev) => (prev === cat.slug ? "" : cat.slug))
                      }
                      className={cn(
                        "shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                        selected
                          ? "bg-[#9A3412] text-[#FAF8F4] shadow-[0_6px_16px_-6px_rgba(154,52,18,0.5)]"
                          : "border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_2px_6px_rgba(24,22,20,0.06)] hover:border-[#9A3412]/50 hover:bg-[#FAF8F4]"
                      )}
                    >
                      {cat.name}
                    </button>
                  );
                })}

              <span className="mx-1 hidden h-6 w-px shrink-0 bg-[#CFC7B9] sm:inline-block" />

              <button
                type="button"
                onClick={() =>
                  setKind((prev) => (prev === "attraction" ? "all" : "attraction"))
                }
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                  kind === "attraction"
                    ? "bg-[#181614] text-[#FAF8F4] shadow-[0_6px_16px_-6px_rgba(24,22,20,0.45)]"
                    : "border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_2px_6px_rgba(24,22,20,0.06)] hover:border-[#181614]/50 hover:bg-[#FAF8F4]"
                )}
              >
                Objek Wisata
              </button>

              <button
                type="button"
                onClick={() =>
                  setKind((prev) =>
                    prev === "tourism_village" ? "all" : "tourism_village"
                  )
                }
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                  kind === "tourism_village"
                    ? "bg-[#181614] text-[#FAF8F4] shadow-[0_6px_16px_-6px_rgba(24,22,20,0.45)]"
                    : "border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_2px_6px_rgba(24,22,20,0.06)] hover:border-[#181614]/50 hover:bg-[#FAF8F4]"
                )}
              >
                Desa Wisata
              </button>

              <button
                type="button"
                onClick={() => setOnlyAlternative((prev) => !prev)}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
                  onlyAlternative
                    ? "bg-[#2F5D3A] text-[#FAF8F4] shadow-[0_6px_16px_-6px_rgba(47,93,58,0.48)]"
                    : "border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_2px_6px_rgba(24,22,20,0.06)] hover:border-[#2F5D3A]/60 hover:bg-[#FAF8F4]"
                )}
              >
                Alternatif Sepi
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-2.5">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#CFC7B9] bg-white px-3 py-1.5 shadow-[0_2px_6px_rgba(24,22,20,0.06)] sm:flex-initial">
                <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#3F3A34]" strokeWidth={2} />
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-7 w-full min-w-[126px] border-0 bg-transparent p-0 text-xs font-bold text-[#181614] shadow-none focus:ring-0 sm:w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Urutkan: Unggulan</SelectItem>
                    <SelectItem value="name">Nama A–Z</SelectItem>
                    <SelectItem value="price_asc">Harga Tiket Termurah</SelectItem>
                    <SelectItem value="duration_asc">Durasi Tersingkat</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-10 shrink-0 whitespace-nowrap items-center gap-2 rounded-xl border border-[#CFC7B9] bg-white px-3.5 text-xs font-bold text-[#181614] shadow-[0_2px_6px_rgba(24,22,20,0.06)] transition-all hover:border-[#9A3412] cursor-pointer sm:px-4"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                    <span>Filter Lanjutan</span>
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:max-w-md bg-[#FAF8F4] overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle className="font-serif text-2xl font-normal text-[#181614]">
                      Filter Destinasi
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-6">
                    <div className="space-y-2.5">
                      <Label className="text-xs font-bold uppercase tracking-wider text-[#181614]">
                        Rentang Harga Tiket
                      </Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { v: "all", l: "Semua Harga" },
                          { v: "free", l: "Gratis" },
                          { v: "25k", l: "Maks Rp25.000" },
                          { v: "50k", l: "Maks Rp50.000" },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => setPriceRange(opt.v)}
                            className={cn(
                              "rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer",
                              priceRange === opt.v
                                ? "bg-[#9A3412] text-[#FAF8F4] shadow-sm"
                                : "border border-[#CFC7B9] bg-white text-[#181614] hover:bg-[#F2EEE6]"
                            )}
                          >
                            {opt.l}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2.5">
                      <Label className="text-xs font-bold uppercase tracking-wider text-[#181614]">
                        Tingkat Keramaian
                      </Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { v: "all", l: "Semua" },
                          { v: "low", l: "Sepi / Tenang" },
                          { v: "medium", l: "Sedang" },
                          { v: "high", l: "Ramai" },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => setPopularityFilter(opt.v)}
                            className={cn(
                              "rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer",
                              popularityFilter === opt.v
                                ? "bg-[#181614] text-[#FAF8F4] shadow-sm"
                                : "border border-[#CFC7B9] bg-white text-[#181614] hover:bg-[#F2EEE6]"
                            )}
                          >
                            {opt.l}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2.5">
                      <Label className="text-xs font-bold uppercase tracking-wider text-[#181614]">
                        Fasilitas Aksesibilitas
                      </Label>
                      <div className="space-y-2">
                        {ACCESSIBILITY_OPTIONS.map((item) => (
                          <label
                            key={item}
                            className="flex items-center gap-3 rounded-xl border border-[#DFD8CC] bg-white px-3.5 py-2.5 text-sm font-medium text-[#181614] cursor-pointer hover:border-[#9A3412]/50"
                          >
                            <Checkbox
                              checked={accessibilityFilter === item}
                              onCheckedChange={(checked) =>
                                setAccessibilityFilter(checked ? item : "")
                              }
                            />
                            <span>{item}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1 rounded-xl border-[#CFC7B9] text-[#181614] font-bold"
                        onClick={resetFilters}
                      >
                        Reset Semua
                      </Button>
                      <Button
                        type="button"
                        className="flex-1 rounded-xl bg-[#9A3412] hover:bg-[#7C2D12] font-bold"
                        onClick={() => setSheetOpen(false)}
                      >
                        Terapkan ({filteredItems.length})
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </section>

      {/* Split Workspace: Daftar Kartu Timbul (Kiri) + Peta Interaktif Sticky (Kanan) */}
      <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-8 sm:px-8 lg:px-10">
        {/* Ringkasan jumlah hasil & tombol reset */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-[#3F3A34]">
            Menampilkan{" "}
            <strong className="font-bold text-[#181614] tabular-nums">
              {filteredItems.length}
            </strong>{" "}
            dari{" "}
            <strong className="font-bold text-[#181614] tabular-nums">
              {total || filteredItems.length}
            </strong>{" "}
            destinasi terverifikasi &middot; Arahkan kursor ke kartu untuk menyorot lokasi di peta.
          </p>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#181614] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#9A3412] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
            <div className="inline-flex rounded-xl border border-[#CFC7B9] bg-white p-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileView("list")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold",
                  mobileView === "list"
                    ? "bg-[#9A3412] text-[#FAF8F4]"
                    : "text-[#181614]"
                )}
              >
                <List className="h-3.5 w-3.5" />
                Daftar
              </button>
              <button
                type="button"
                onClick={() => setMobileView("map")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold",
                  mobileView === "map"
                    ? "bg-[#9A3412] text-[#FAF8F4]"
                    : "text-[#181614]"
                )}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Peta
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Grid Kartu Destinasi */}
          <div
            className={cn(
              "lg:col-span-7",
              mobileView === "map" && "hidden lg:block"
            )}
          >
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-80 rounded-2xl" />
                ))}
              </div>
            ) : error ? (
              <ErrorState message={error} onRetry={fetchCatalog} />
            ) : filteredItems.length === 0 ? (
              <EmptyState
                title="Tidak ada destinasi yang cocok"
                description="Coba ubah kata kunci atau reset filter untuk melihat semua destinasi di Yogyakarta."
                actionLabel="Reset Filter"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {filteredItems.map((dest) => (
                  <DestinationCard
                    key={dest.id}
                    destination={dest}
                    onHover={setHoveredId}
                    onAddItinerary={setSelectedForItinerary}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Kolom Kanan: Peta Leaflet Timbul Sticky */}
          <div
            className={cn(
              "lg:col-span-5",
              mobileView === "list" && "hidden lg:block"
            )}
          >
            <div className="panel-elevated sticky top-24 overflow-hidden rounded-2xl p-2">
              <div className="flex items-center justify-between px-3 py-2.5 text-xs font-bold text-[#181614]">
                <span>Peta Spasial Kota Yogyakarta</span>
                <span className="rounded-md bg-[#F2EEE6] px-2.5 py-0.5 tabular-nums text-[#3F3A34]">
                  {mapMarkers.length} titik lokasi
                </span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E6E0D6]">
                <MapView
                  markers={mapMarkers}
                  highlightedId={hoveredId}
                  heightClassName="h-[540px] lg:h-[calc(100vh-12rem)]"
                />
              </div>
            </div>
          </div>
        </div>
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

export default function DestinationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F4] p-8">
          <Skeleton className="mx-auto h-96 max-w-7xl rounded-2xl" />
        </div>
      }
    >
      <DestinationsContent />
    </Suspense>
  );
}
