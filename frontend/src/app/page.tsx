"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Clock3, Compass, Leaf, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  AddToItineraryModal,
  DestinationCard,
  DestinationImage,
} from "@/components/destination-card";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading, Stagger, StaggerItem, TiltCard } from "@/components/ui/motion-kit";
import { HomeHero } from "@/components/home/hero";
import { HeritageScroll } from "@/components/home/heritage-scroll";
import { CategoryBento, ItineraryCta, JogjaHistorySection } from "@/components/home/sections";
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
import { FALLBACK_CATEGORIES, SHOWCASE } from "@/lib/showcase";
import { formatDuration, formatIdr, formatShortAddress, safeParseJson } from "@/lib/utils";

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-[#1C1917]/10 bg-white px-4 py-2 text-sm font-medium text-[#1C1917] transition-all hover:border-primary hover:bg-primary hover:text-white"
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
    </Link>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { isSaved, markSaved, unmarkSaved, syncSavedIds } = useItineraryTracker();
  const [searchText, setSearchText] = useState("");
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
        api.destinations.list({ limit: 24 }),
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
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Draf rencana perjalanan tidak dapat dibaca dari penyimpanan browser."
      );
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
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Status draf rencana perjalanan tidak dapat diperbarui."
        );
      }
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
      setGuestItinerary(writeGuestItinerary({ ...guestItinerary, destinations: remaining }));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Destinasi tidak dapat dihapus dari draf rencana perjalanan."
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
        toast.info("Masuk atau daftar sebagai wisatawan untuk menyimpan rencana perjalanan.");
        router.push("/login");
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Permintaan simpan rencana perjalanan tidak dapat disimpan."
        );
      }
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
        const updated = writeGuestItinerary({
          ...guestItinerary,
          itineraryId,
          saveRequested: true,
        });
        setGuestItinerary(updated);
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
        err instanceof Error ? err.message : "Rencana perjalanan gagal disimpan ke akun."
      );
    } finally {
      setSavingGuestItinerary(false);
    }
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    if (kindFilter !== "all") params.set("kind", kindFilter);
    const qs = params.toString();
    router.push(`/destinations${qs ? `?${qs}` : ""}`);
  };

  const alternatives = destinations.filter((d) => d.isAlternative).slice(0, 3);
  const villages = destinations
    .filter((d) => d.kind === "tourism_village")
    .slice(0, 3);

  const shownCategories = categories.length > 0 ? categories : FALLBACK_CATEGORIES;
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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="flex-1">
        <HomeHero
          searchText={searchText}
          setSearchText={setSearchText}
          kindFilter={kindFilter}
          setKindFilter={setKindFilter}
          onSubmit={handleHeroSearch}
          destinationCount={destinations.length || SHOWCASE.length}
          categoryCount={shownCategories.length}
        />

        {guestItinerary && guestItinerary.destinations.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-primary">
                    <Clock3 className="h-4 w-4" strokeWidth={1.8} />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                      Draf rencana perjalanan sementara
                    </span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#1C1917]">
                    {guestItinerary.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#6B655E]">
                    {guestItinerary.destinations.length} destinasi · Draf tersimpan
                    di browser selama 1 jam. Masuk untuk menyimpannya ke akun.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    disabled={savingGuestItinerary}
                    onClick={() => {
                      try {
                        clearGuestItinerary();
                        setGuestItinerary(null);
                        syncSavedIds([]);
                      } catch (err) {
                        toast.error(
                          err instanceof Error
                            ? err.message
                            : "Draf rencana perjalanan tidak dapat dihapus."
                        );
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                    Hapus Draf
                  </Button>
                  <Button
                    disabled={authLoading || savingGuestItinerary}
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

              <ul className="mt-5 grid gap-2 border-t border-[#E7E5E0] pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {guestItinerary.destinations.map((destination) => (
                  <li
                    key={destination.id}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-[#FAF9F6] px-3 py-2"
                  >
                    <Link
                      href={`/destinations/${destination.slug}`}
                      className="truncate text-sm font-medium text-[#1C1917] hover:text-primary"
                    >
                      {destination.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeGuestDestination(destination.id)}
                      aria-label={`Hapus ${destination.name} dari draf`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B655E] transition-colors hover:bg-white hover:text-primary cursor-pointer"
                    >
                      <X className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <HeritageScroll />

        <JogjaHistorySection />

        {error && (
          <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
            <ErrorState message={error} onRetry={loadData} />
          </section>
        )}

        {!loading && !error && destinations.length === 0 && (
          <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <EmptyState
              icon={Compass}
              title="Katalog Destinasi Sedang Disiapkan"
              description="Katalog destinasi sedang disiapkan. Masuk sebagai administrator untuk menambahkan destinasi pertama."
              actionLabel="Masuk Portal"
              onAction={() => router.push("/login")}
            />
          </section>
        )}

        {/* Destinasi Alternatif (data live dari backend) */}
        {(loading || alternatives.length > 0) && (
          <section
            id="pilih-destinasi-itinerary"
            className="relative scroll-mt-24 overflow-hidden bg-[#EEF4EB] py-24"
          >
            <div className="batik-parang pointer-events-none absolute inset-0 text-gadung opacity-[0.05]" />
            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading
                index="03"
                eyebrow="Alternatif Jauh dari Keramaian"
                title={
                  <>
                    Sisi Jogja yang{" "}
                    <span className="italic text-gadung">masih lengang.</span>
                  </>
                }
                description="Pilihan tempat bernuansa autentik untuk menikmati Yogyakarta dengan ritme lebih santai."
                action={<SectionLink href="/destinations?kind=tourism_village">Lihat semua alternatif</SectionLink>}
              />

              {loading ? (
                <div className="grid gap-6 lg:grid-cols-12">
                  <Skeleton className="h-96 rounded-[24px] lg:col-span-7" />
                  <div className="space-y-4 lg:col-span-5">
                    <Skeleton className="h-44 rounded-[24px]" />
                    <Skeleton className="h-44 rounded-[24px]" />
                  </div>
                </div>
              ) : (
                <Stagger className="grid gap-6 lg:grid-cols-12">
                  {alternatives[0] && (
                    <StaggerItem className="lg:col-span-7">
                      <DestinationCard
                        destination={alternatives[0]}
                        onAddItinerary={setSelectedForItinerary}
                        featured
                      />
                    </StaggerItem>
                  )}
                  {alternatives.length > 1 && (
                    <div className="flex flex-col gap-5 lg:col-span-5">
                      {alternatives.slice(1, 3).map((dest) => (
                        <StaggerItem key={dest.id} className="flex flex-1">
                          <TiltCard max={4} className="flex flex-1 rounded-[22px]">
                            <article className="group flex flex-1 overflow-hidden rounded-[22px] border border-white bg-white/80 shadow-[0_10px_40px_-20px_rgba(28,25,23,.25)] backdrop-blur transition-shadow hover:shadow-[0_24px_60px_-24px_rgba(28,25,23,.35)]">
                              <Link
                                href={`/destinations/${dest.slug}`}
                                className="relative w-36 shrink-0 overflow-hidden bg-muted sm:w-48"
                              >
                                <DestinationImage
                                  photoUrls={dest.photoUrls}
                                  slug={dest.slug}
                                  name={dest.name}
                                  categoryName={
                                    safeParseJson<Destination["categories"]>(dest.categories, [])[0]?.name
                                  }
                                  className="h-full w-full transition-transform duration-700 group-hover:scale-110"
                                />
                              </Link>
                              <div className="flex flex-1 flex-col justify-between p-5">
                                <div className="space-y-2">
                                  <Badge variant="sage">
                                    <Leaf className="h-3 w-3" strokeWidth={2} />
                                    Alternatif Sepi
                                  </Badge>
                                  <Link href={`/destinations/${dest.slug}`} className="block">
                                    <h3 className="font-serif text-xl leading-tight text-foreground transition-colors line-clamp-1 group-hover:text-primary">
                                      {dest.name}
                                    </h3>
                                  </Link>
                                  <p className="text-[13px] text-muted-foreground line-clamp-1">
                                    {formatShortAddress(dest.address)} &bull;{" "}
                                    {formatDuration(dest.visitDurationMinutes)}
                                  </p>
                                  {(dest.summary || dest.description) && (
                                    <p className="text-[12.5px] leading-relaxed text-[#57524C] line-clamp-2">
                                      {dest.summary || dest.description}
                                    </p>
                                  )}
                                </div>
                                <div className="mt-3 flex items-center justify-between border-t border-secondary pt-3">
                                  <span className="text-sm font-semibold tabular-nums text-foreground">
                                    {formatIdr(dest.ticketPriceIdr)}
                                  </span>
                                  {(() => {
                                    const saved = isSaved(dest.id);
                                    return (
                                      <button
                                        type="button"
                                        disabled={saved}
                                        className={
                                          saved
                                            ? "inline-flex items-center gap-1 rounded-full border border-[#D6D3CD] bg-[#E7E5E0] px-3 py-1.5 text-xs font-medium text-[#78716C] cursor-not-allowed"
                                            : "rounded-full border border-[#E7E5E0] px-3 py-1.5 text-xs font-medium transition-all hover:border-primary hover:bg-primary hover:text-white cursor-pointer"
                                        }
                                        onClick={() => !saved && setSelectedForItinerary(dest)}
                                      >
                                        {saved ? (
                                          <>
                                            <Check className="h-3 w-3" strokeWidth={2.2} />
                                            Tersimpan
                                          </>
                                        ) : (
                                          "+ Rencana"
                                        )}
                                      </button>
                                    );
                                  })()}
                                </div>
                              </div>
                            </article>
                          </TiltCard>
                        </StaggerItem>
                      ))}
                    </div>
                  )}
                </Stagger>
              )}
            </div>
          </section>
        )}

        <CategoryBento categories={shownCategories} counts={categoryCounts} />

        {/* Desa Wisata */}
        {(loading || villages.length > 0) && (
          <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
            <SectionHeading
              index="05"
              eyebrow="Kehangatan Desa Wisata"
              title={
                <>
                  Pulang membawa cerita,{" "}
                  <span className="italic text-primary">bukan cuma foto.</span>
                </>
              }
              description="Kampung wisata dan sentra kriya dengan interaksi budaya lokal."
              action={<SectionLink href="/destinations?kind=tourism_village">Semua desa wisata</SectionLink>}
            />

            {loading ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-80 rounded-[22px]" />
                ))}
              </div>
            ) : (
              <Stagger className="grid gap-6 md:grid-cols-3">
                {villages.map((dest) => (
                  <StaggerItem key={dest.id}>
                    <DestinationCard destination={dest} onAddItinerary={setSelectedForItinerary} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </section>
        )}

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
