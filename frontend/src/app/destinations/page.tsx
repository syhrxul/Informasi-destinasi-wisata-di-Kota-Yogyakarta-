"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, Map as MapIcon, List, Search, X } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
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
  const [sortBy, setSortBy] = useState("name");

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
    } else {
      items.sort((a, b) => a.name.localeCompare(b.name, "id"));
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

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* Sticky Category & Filter Bar */}
      <div className="sticky top-16 z-30 border-b border-[#E7E5E0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setKind("all");
                setOnlyAlternative(false);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                !category && kind === "all" && !onlyAlternative
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-[#E7E5E0] bg-white text-[#6B655E] hover:bg-[#F2EFE9]"
              )}
            >
              Semua
            </button>
            {categories
              .filter((cat) => cat.slug !== "desa-wisata")
              .map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() =>
                  setCategory((prev) => (prev === cat.slug ? "" : cat.slug))
                }
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  category === cat.slug
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-[#E7E5E0] bg-white text-[#6B655E] hover:bg-[#F2EFE9]"
                )}
              >
                {cat.name}
              </button>
            ))}
            <Separator orientation="vertical" className="h-5 mx-0.5" />
            <button
              type="button"
              onClick={() =>
                setKind((prev) =>
                  prev === "attraction" ? "all" : "attraction"
                )
              }
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                kind === "attraction"
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-[#E7E5E0] bg-white text-[#6B655E] hover:bg-[#F2EFE9]"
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
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                kind === "tourism_village"
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-[#E7E5E0] bg-white text-[#6B655E] hover:bg-[#F2EFE9]"
              )}
            >
              Desa Wisata
            </button>
            <button
              type="button"
              onClick={() => setOnlyAlternative((prev) => !prev)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                onlyAlternative
                  ? "border-[#15803D] bg-[#F0FDF4] text-[#15803D]"
                  : "border-[#E7E5E0] bg-white text-[#6B655E] hover:bg-[#F2EFE9]"
              )}
            >
              Alternatif Sepi
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block w-52">
              <Search
                className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9C948B]"
                strokeWidth={1.6}
              />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama/alamat..."
                className="h-9 pl-8 text-xs"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9C948B] hover:text-[#1C1917]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Filter
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filter Destinasi</SheetTitle>
                </SheetHeader>
                <div className="space-y-5 py-2">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Jenis Wisata
                    </Label>
                    <Select value={kind} onValueChange={setKind}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="attraction">Objek Wisata</SelectItem>
                        <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Tingkat Keramaian
                    </Label>
                    <Select
                      value={popularityFilter}
                      onValueChange={setPopularityFilter}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="low">Sepi / Rendah</SelectItem>
                        <SelectItem value="medium">Sedang</SelectItem>
                        <SelectItem value="high">Ramai / Tinggi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Rentang Harga Tiket
                    </Label>
                    <Select value={priceRange} onValueChange={setPriceRange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Harga</SelectItem>
                        <SelectItem value="free">Gratis</SelectItem>
                        <SelectItem value="25k">Maksimal Rp25.000</SelectItem>
                        <SelectItem value="50k">Maksimal Rp50.000</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Fitur Aksesibilitas
                    </Label>
                    <div className="space-y-2">
                      {ACCESSIBILITY_OPTIONS.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer"
                        >
                          <Checkbox
                            checked={accessibilityFilter === opt}
                            onCheckedChange={(checked) =>
                              setAccessibilityFilter(checked ? opt : "")
                            }
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-[#E7E5E0]">
                    <Button
                      className="flex-1"
                      onClick={() => setSheetOpen(false)}
                    >
                      Terapkan Filter
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        resetFilters();
                        setSheetOpen(false);
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 lg:hidden"
              onClick={() =>
                setMobileView((prev) => (prev === "list" ? "map" : "list"))
              }
            >
              {mobileView === "list" ? (
                <>
                  <MapIcon className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Peta
                </>
              ) : (
                <>
                  <List className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Daftar
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Split-View 60/40 */}
      <main className="page-enter flex-1 bg-[#F8F6F1] px-4 py-6 lg:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Panel (60% ~ 7 cols) */}
          <div
            className={cn(
              "lg:col-span-7 space-y-5",
              mobileView === "map" ? "hidden lg:block" : "block"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#6B655E]">
                Menampilkan{" "}
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {filteredItems.length}
                </span>{" "}
                dari {total} destinasi
              </p>
              <div className="w-44">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Urutkan: Nama (A-Z)</SelectItem>
                    <SelectItem value="price_asc">Harga Terendah</SelectItem>
                    <SelectItem value="duration_asc">Durasi Tersingkat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-72 rounded-xl" />
                ))}
              </div>
            ) : error ? (
              <ErrorState message={error} onRetry={fetchCatalog} />
            ) : filteredItems.length === 0 ? (
              <EmptyState
                title="Tidak ada destinasi yang sesuai dengan filter saat ini"
                description="Coba ubah kata kunci pencarian atau atur ulang filter yang aktif."
                actionLabel="Reset Semua Filter"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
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

          {/* Right Panel (40% ~ 5 cols) */}
          <div
            className={cn(
              "lg:col-span-5",
              mobileView === "list" ? "hidden lg:block" : "block"
            )}
          >
            <div className="lg:sticky lg:top-36">
              <MapView
                markers={mapMarkers}
                highlightedId={hoveredId}
                heightClassName="h-[500px] lg:h-[calc(100vh-10rem)]"
              />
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
        <div className="min-h-screen bg-[#FAF9F6] p-8">
          <Skeleton className="h-12 w-full mb-6" />
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="lg:col-span-7 h-96" />
            <Skeleton className="lg:col-span-5 h-96" />
          </div>
        </div>
      }
    >
      <DestinationsContent />
    </Suspense>
  );
}
