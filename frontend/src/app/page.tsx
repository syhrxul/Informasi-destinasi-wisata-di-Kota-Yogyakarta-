"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock3, Compass, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  AddToItineraryModal,
  DestinationCard,
} from "@/components/destination-card";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeHero } from "@/components/home/hero";
import { HeritageScroll } from "@/components/home/heritage-scroll";
import {
  CategoryEditorialGrid,
  ItineraryCta,
  JogjaHistorySection,
} from "@/components/home/sections";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";
import {
  api,
  type Destination,
  type DestinationCategory,
} from "@/lib/api";
import { useAuth } from "@/components/auth-provider";
import {
  clearGuestItinerary,
  readGuestItinerary,
  writeGuestItinerary,
  type GuestItineraryDraft,
} from "@/lib/guest-itinerary";
import { FALLBACK_CATEGORIES } from "@/lib/showcase";
import { resolveDestinationPhotos, safeParseJson } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { markSaved, unmarkSaved, syncSavedIds } = useItineraryTracker();

  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState("all");
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedForItinerary, setSelectedForItinerary] =
    useState<Destination | null>(null);
  const [guestItinerary, setGuestItinerary] =
    useState<GuestItineraryDraft | null>(null);
  const [savingGuestItinerary, setSavingGuestItinerary] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [destRes, catRes] = await Promise.all([
        api.destinations.list({ limit: 50 }),
        api.categories.list(),
      ]);
      setDestinations(destRes.items);
      setCategories(catRes.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server SapaJogja."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    try {
      setGuestItinerary(readGuestItinerary());
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    if (!guestItinerary) return;
    const timeout = window.setTimeout(() => {
      try {
        const current = readGuestItinerary();
        setGuestItinerary(current);
        if (!current) {
          syncSavedIds([]);
          toast.info("Draf rencana perjalanan sementara telah kedaluwarsa.");
        }
      } catch {}
    }, Math.max(0, guestItinerary.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [guestItinerary, syncSavedIds]);

  const addGuestDestination = (destination: Destination) => {
    try {
      const current = readGuestItinerary();
      if (current?.destinations.some((item) => item.id === destination.id)) {
        markSaved(destination.id);
        toast.info(`${destination.name} sudah ada di draf rencana perjalanan.`);
        return false;
      }

      const next = writeGuestItinerary({
        title: current?.title ?? "Jelajah Yogyakarta",
        destinations: [
          ...(current?.destinations ?? []),
          { id: destination.id, name: destination.name, slug: destination.slug },
        ],
        saveRequested: current?.saveRequested ?? false,
        ...(current?.itineraryId ? { itineraryId: current.itineraryId } : {}),
      });
      setGuestItinerary(next);
      markSaved(destination.id);
      toast.success(`${destination.name} ditambahkan ke draf rencana perjalanan.`);
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Destinasi tidak dapat ditambahkan ke draf rencana perjalanan."
      );
      return false;
    }
  };

  const removeGuestDestination = (destinationId: string) => {
    if (!guestItinerary) return;
    try {
      const remaining = guestItinerary.destinations.filter(
        (destination) => destination.id !== destinationId
      );
      unmarkSaved(destinationId);
      if (remaining.length === 0) {
        clearGuestItinerary();
        setGuestItinerary(null);
        return;
      }
      setGuestItinerary(
        writeGuestItinerary({ ...guestItinerary, destinations: remaining })
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Destinasi tidak dapat dihapus dari draf."
      );
    }
  };

  const handleSaveGuestItinerary = async () => {
    if (!guestItinerary) return;

    if (!user) {
      try {
        setGuestItinerary(
          writeGuestItinerary({ ...guestItinerary, saveRequested: true })
        );
        toast.info(
          "Masuk atau daftar sebagai wisatawan untuk menyimpan rencana perjalanan."
        );
        router.push("/login");
      } catch {}
      return;
    }

    if (user.role !== "tourist") {
      toast.error("Simpan rencana perjalanan memerlukan akun Wisatawan.");
      return;
    }

    setSavingGuestItinerary(true);
    try {
      let itineraryId = guestItinerary.itineraryId;
      if (!itineraryId) {
        const created = await api.itineraries.create({
          title: guestItinerary.title,
        });
        itineraryId = created.id;
        setGuestItinerary(
          writeGuestItinerary({
            ...guestItinerary,
            itineraryId,
            saveRequested: true,
          })
        );
      }

      await api.itineraries.replaceStops(
        itineraryId,
        guestItinerary.destinations.map((destination) => destination.id)
      );
      clearGuestItinerary();
      setGuestItinerary(null);
      toast.success("Rencana perjalanan berhasil disimpan ke akun Anda.");
      router.push(`/itineraries/${itineraryId}`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Rencana perjalanan gagal disimpan ke akun."
      );
    } finally {
      setSavingGuestItinerary(false);
    }
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (kindFilter !== "all") params.set("kind", kindFilter);
    const qs = params.toString();
    router.push(`/destinations${qs ? `?${qs}` : ""}`);
  };

  // Di Beranda, hanya tampilkan destinasi yang memiliki foto nyata (nol kotak abu-abu kosong)
  const photoVerified = useMemo(
    () =>
      destinations.filter(
        (d) => resolveDestinationPhotos(d.photoUrls, d.slug).length > 0
      ),
    [destinations]
  );

  const featuredList = useMemo(() => {
    const prioritySlugs = [
      "taman-sari-yogyakarta",
      "keraton-yogyakarta",
      "museum-sonobudoyo",
      "museum-benteng-vredeburg",
      "pasar-beringharjo",
      "museum-affandi-yogyakarta",
    ];
    const picked: Destination[] = [];
    for (const slug of prioritySlugs) {
      const match = photoVerified.find((d) => d.slug === slug);
      if (match) picked.push(match);
    }
    for (const d of photoVerified) {
      if (picked.length >= 6) break;
      if (!picked.some((p) => p.id === d.id)) picked.push(d);
    }
    return picked.slice(0, 6);
  }, [photoVerified]);

  const quietAlternatives = useMemo(() => {
    const altWithPhotos = photoVerified.filter((d) => d.isAlternative);
    if (altWithPhotos.length >= 3) return altWithPhotos.slice(0, 3);
    const villagesWithPhotos = photoVerified.filter(
      (d) =>
        d.kind === "tourism_village" &&
        !altWithPhotos.some((a) => a.id === d.id)
    );
    return [...altWithPhotos, ...villagesWithPhotos].slice(0, 3);
  }, [photoVerified]);

  const shownCategories =
    categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of destinations) {
      for (const c of safeParseJson<Destination["categories"]>(d.categories, [])) {
        if (c?.slug) counts[c.slug] = (counts[c.slug] ?? 0) + 1;
      }
    }
    return counts;
  }, [destinations]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <Navbar transparent />

      <main id="main-content" className="flex-1">
        <HomeHero
          searchText={searchText}
          setSearchText={setSearchText}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          kindFilter={kindFilter}
          setKindFilter={setKindFilter}
          categories={shownCategories}
          onSubmit={handleHeroSearch}
        />

        {/* Banner Draf Rencana Sementara (muncul hanya jika pengunjung sudah menyimpan tujuan) */}
        {guestItinerary && guestItinerary.destinations.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 lg:px-12">
            <div className="panel-elevated rounded-2xl p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9A3412]">
                    <Clock3 className="h-4 w-4" strokeWidth={1.8} />
                    <span>Draf rencana perjalanan sementara (berlaku 1 jam)</span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-normal text-[#181614]">
                    {guestItinerary.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#5C564E]">
                    {guestItinerary.destinations.length} destinasi tersimpan di
                    perangkat ini. Masuk sebagai wisatawan untuk menyimpannya ke akun.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="outline"
                    disabled={savingGuestItinerary}
                    className="rounded-lg"
                    onClick={() => {
                      clearGuestItinerary();
                      setGuestItinerary(null);
                      syncSavedIds([]);
                    }}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                    Hapus Draf
                  </Button>
                  <Button
                    disabled={authLoading || savingGuestItinerary}
                    className="rounded-lg bg-[#9A3412] hover:bg-[#7C2D12]"
                    onClick={() => void handleSaveGuestItinerary()}
                  >
                    {savingGuestItinerary
                      ? "Menyimpan..."
                      : user?.role === "tourist"
                      ? "Simpan ke Akun"
                      : "Masuk untuk Simpan"}
                  </Button>
                </div>
              </div>

              <ul className="mt-5 grid gap-2.5 border-t border-[#F0ECE4] pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {guestItinerary.destinations.map((destination) => (
                  <li
                    key={destination.id}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-[#FAF8F4] px-3.5 py-2.5"
                  >
                    <Link
                      href={`/destinations/${destination.slug}`}
                      className="truncate text-sm font-medium text-[#181614] hover:text-[#9A3412]"
                    >
                      {destination.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeGuestDestination(destination.id)}
                      aria-label={`Hapus ${destination.name} dari draf`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#5C564E] transition-colors hover:bg-white hover:text-[#9A3412] cursor-pointer"
                    >
                      <X className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {error && (
          <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 lg:px-12">
            <ErrorState message={error} onRetry={loadData} />
          </section>
        )}

        {!loading && !error && destinations.length === 0 && (
          <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
            <EmptyState
              icon={Compass}
              title="Katalog Destinasi Sedang Disiapkan"
              description="Belum ada destinasi yang diterbitkan. Silakan kembali beberapa saat lagi."
              actionLabel="Buka Katalog"
              onAction={() => router.push("/destinations")}
            />
          </section>
        )}

        {/* Galeri Sorotan Horizontal Bebas (dari referensi web awal) */}
        <HeritageScroll />

        {/* Pilihan Utama Yogyakarta (100% berfoto nyata) */}
        {(loading || featuredList.length > 0) && (
          <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
            <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DFD8CC] pb-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <h2 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-4xl">
                  Pilihan utama Kota Yogyakarta
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#3F3A34]">
                  Destinasi terverifikasi dengan tarif tiket resmi, jam buka, dan
                  ulasan pengunjung.
                </p>
              </div>
              <Link
                href="/destinations"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] underline underline-offset-4 transition-colors hover:text-[#7C2D12]"
              >
                <span>Lihat semua {destinations.length || 21} destinasi</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </Link>
            </div>

            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-80 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredList.map((dest) => (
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

        {/* Sudut Tenang / Alternatif Sepi */}
        {(loading || quietAlternatives.length > 0) && (
          <section
            id="pilih-destinasi-itinerary"
            className="relative overflow-hidden border-y border-[#E6E0D6] bg-[#F2EEE6] py-20 lg:py-24"
          >
            <BatikSectionDivider className="absolute inset-x-0 top-0" />
            <BatikBandTexture pattern="parang" tone="stone" />
            <WayangFigure
              figure="semar"
              tone="paper"
              className="-right-3 top-2 h-[145px] w-[120px] opacity-80 lg:-right-4 lg:top-6 lg:h-[260px] lg:w-[220px] lg:opacity-100"
            />
            <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
              <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DDD6C9] pb-6 md:flex-row md:items-end">
                <div className="max-w-xl">
                  <h2 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-4xl">
                    Sudut tenang di luar keramaian
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#524D46]">
                    Kampung pusaka dan desa wisata autentik untuk menikmati
                    Yogyakarta dengan tempo yang lebih santai.
                  </p>
                </div>
                <Link
                  href="/destinations?kind=tourism_village"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] underline underline-offset-4 transition-colors hover:text-[#7C2D12]"
                >
                  <span>Jelajahi desa wisata</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                </Link>
              </div>

              {loading ? (
                <div className="grid gap-6 md:grid-cols-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-80 rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-3">
                  {quietAlternatives.map((dest) => (
                    <DestinationCard
                      key={dest.id}
                      destination={dest}
                      onAddItinerary={setSelectedForItinerary}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <CategoryEditorialGrid
          categories={shownCategories}
          counts={categoryCounts}
        />

        <JogjaHistorySection />

        <ItineraryCta />
      </main>

      <Footer />

      <AddToItineraryModal
        destination={selectedForItinerary}
        open={Boolean(selectedForItinerary)}
        onAddGuest={addGuestDestination}
        onOpenChange={(open) => {
          if (!open) setSelectedForItinerary(null);
        }}
      />
    </div>
  );
}
