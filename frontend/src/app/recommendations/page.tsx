"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Compass, SlidersHorizontal, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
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
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  api,
  type Destination,
  type DestinationCategory,
  type DestinationRecommendation,
} from "@/lib/api";
import { cn } from "@/lib/utils";

const QUICK_PRESETS = [
  {
    id: "hemat-budaya",
    title: "Hemat & Cagar Budaya",
    description: "Keraton, istana air, dan pasar pusaka dengan tiket terjangkau di bawah Rp25.000.",
    interests: ["cagar-budaya", "kuliner-heritage"],
    maxBudgetIdr: 25000,
    maxDurationMinutes: 240,
    kindFilter: "all",
    prioritizeAlternative: false,
  },
  {
    id: "santai-sepi",
    title: "Santai & Jauh Keramaian",
    description: "Desa wisata dan sudut alternatif yang lebih tenang untuk jalan tanpa tergesa.",
    interests: ["desa-wisata", "cagar-budaya"],
    maxBudgetIdr: 50000,
    maxDurationMinutes: 240,
    kindFilter: "all",
    prioritizeAlternative: true,
  },
  {
    id: "museum-sejarah",
    title: "Tur Museum & Sejarah",
    description: "Jelajah koleksi budaya Jawa, diorama kemerdekaan, hingga galeri seni rupa.",
    interests: ["museum"],
    maxBudgetIdr: 50000,
    maxDurationMinutes: 240,
    kindFilter: "attraction",
    prioritizeAlternative: false,
  },
];

const BUDGET_CHOICES = [
  { label: "Gratis", value: 0 },
  { label: "≤ Rp25.000", value: 25000 },
  { label: "≤ Rp50.000", value: 50000 },
  { label: "≤ Rp100.000", value: 100000 },
];

const DURATION_CHOICES = [
  { label: "Singkat (2 jam)", value: 120 },
  { label: "Setengah hari (4 jam)", value: 240 },
  { label: "Seharian (8 jam)", value: 480 },
];

export default function RecommendationsPage() {
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [maxBudgetIdr, setMaxBudgetIdr] = useState<number>(50000);
  const [maxDurationMinutes, setMaxDurationMinutes] = useState<number>(240);
  const [prioritizeAlternative, setPrioritizeAlternative] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const [results, setResults] = useState<DestinationRecommendation[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedForItinerary, setSelectedForItinerary] =
    useState<Destination | null>(null);

  useEffect(() => {
    api.categories
      .list()
      .then((res) => {
        setCategories(res.items);
        if (res.items.length > 0) {
          setSelectedInterests([res.items[0].slug]);
        }
      })
      .catch(() => {
        toast.error("Gagal memuat daftar kategori minat.");
      })
      .finally(() => setLoadingCats(false));
  }, []);

  const toggleInterest = (slug: string) => {
    setActivePreset(null);
    setSelectedInterests((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const runRecommend = async (params: {
    interests: string[];
    maxBudgetIdr: number;
    maxDurationMinutes: number;
  }) => {
    if (params.interests.length === 0) {
      toast.error("Pilih minimal 1 kategori minat terlebih dahulu.");
      return;
    }

    setLoadingRecs(true);
    setError(null);
    setHasSearched(true);
    try {
      const res = await api.recommendations.recommend({
        interests: params.interests,
        maxBudgetIdr: params.maxBudgetIdr,
        maxDurationMinutes: params.maxDurationMinutes,
        accessibilityRequirements: [],
        limit: 12,
      });
      setResults(res.recommendations);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memproses rekomendasi destinasi."
      );
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleRecommend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await runRecommend({
      interests: selectedInterests,
      maxBudgetIdr,
      maxDurationMinutes,
    });
  };

  const handleApplyPreset = async (preset: (typeof QUICK_PRESETS)[number]) => {
    setActivePreset(preset.id);
    setSelectedInterests(preset.interests);
    setMaxBudgetIdr(preset.maxBudgetIdr);
    setMaxDurationMinutes(preset.maxDurationMinutes);
    setKindFilter(preset.kindFilter);
    setPrioritizeAlternative(preset.prioritizeAlternative);
    await runRecommend({
      interests: preset.interests,
      maxBudgetIdr: preset.maxBudgetIdr,
      maxDurationMinutes: preset.maxDurationMinutes,
    });
  };

  const displayedResults = useMemo(() => {
    let list = [...results];
    if (kindFilter !== "all") {
      list = list.filter((item) => item.destination.kind === kindFilter);
    }
    if (prioritizeAlternative) {
      list.sort(
        (a, b) =>
          Number(b.destination.isAlternative) -
            Number(a.destination.isAlternative) || b.score - a.score
      );
    }
    return list;
  }, [results, kindFilter, prioritizeAlternative]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <Navbar />

      {/* Header Halaman Bersih (Tanpa keterangan kecil AI di atas judul & tanpa dark glow) */}
      <section className="relative overflow-hidden border-b border-[#DFD8CC] bg-[#F2EEE6]">
        <BatikBandTexture pattern="truntum" tone="stone" />
        <WayangFigure
          figure="semar"
          tone="paper"
          className="right-0 top-1 h-[145px] w-[125px] opacity-80 lg:right-2 lg:top-2 lg:h-[270px] lg:w-[230px] lg:opacity-100"
        />
        <BatikSectionDivider className="absolute inset-x-0 bottom-0" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-[2.6rem] sm:leading-[1.12]">
              Rekomendasi sesuai gaya perjalananmu
            </h1>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#3F3A34]">
              Bingung mulai dari mana? Pilih salah satu paket gaya jalan di bawah
              untuk hasil instan, atau atur minat dan anggaranmu sendiri.
            </p>
          </div>

          {/* Pilihan Cepat 1 Klik untuk Pemula (Kartu Timbul) */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {QUICK_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => void handleApplyPreset(preset)}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl p-5 text-left transition-all cursor-pointer",
                    isSelected
                      ? "bg-[#9A3412] text-[#FAF8F4] shadow-[0_16px_36px_-14px_rgba(154,52,18,0.55)] -translate-y-0.5"
                      : "card-elevated text-[#181614]"
                  )}
                >
                  <div
                    aria-hidden="true"
                    className={cn(
                      "batik-kawung pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rotate-12 transition-transform duration-700 group-hover:rotate-45",
                      isSelected
                        ? "text-[#F2CB7F] opacity-[0.16]"
                        : "text-[#9A3412] opacity-[0.09]"
                    )}
                  />
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <h2 className="font-serif text-xl font-normal">
                      {preset.title}
                    </h2>
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                        isSelected
                          ? "bg-[#FAF8F4] text-[#9A3412]"
                          : "bg-[#F2EEE6] text-[#181614] group-hover:bg-[#9A3412] group-hover:text-[#FAF8F4]"
                      )}
                    >
                      {isSelected ? (
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      ) : (
                        <ArrowRight className="h-4 w-4" strokeWidth={2} />
                      )}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "relative z-10 mt-2 text-[13.5px] leading-relaxed",
                      isSelected ? "text-[#FAF8F4]/90" : "text-[#3F3A34]"
                    )}
                  >
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-5 py-10 sm:px-8 lg:px-12"
      >
        {/* Panel Pengaturan Manual (Kartu Timbul + Pilihan Blok Solid) */}
        <section className="panel-elevated rounded-2xl p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2.5 border-b border-[#EAE4D9] pb-4">
            <SlidersHorizontal className="h-5 w-5 text-[#9A3412]" strokeWidth={1.8} />
            <h2 className="font-serif text-2xl font-normal text-[#181614]">
              Atur preferensi sendiri
            </h2>
          </div>

          <form onSubmit={handleRecommend} className="space-y-7">
            {/* Langkah 1: Kategori Minat (Blok Solid saat dipilih) */}
            <div className="space-y-3">
              <Label className="text-sm font-bold text-[#181614]">
                1. Pilih kategori minat (boleh lebih dari satu)
              </Label>
              {loadingCats ? (
                <div className="flex flex-wrap gap-2.5">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-11 w-32 rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {categories.map((cat) => {
                    const selected = selectedInterests.includes(cat.slug);
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => toggleInterest(cat.slug)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer",
                          selected
                            ? "bg-[#9A3412] text-[#FAF8F4] shadow-[0_8px_20px_-8px_rgba(154,52,18,0.5)]"
                            : "border border-[#CFC7B9] bg-[#FAF8F4] text-[#181614] shadow-xs hover:border-[#9A3412]/50 hover:bg-white"
                        )}
                      >
                        <span>{cat.name}</span>
                        {selected && <Check className="h-4 w-4 shrink-0" strokeWidth={2.4} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Langkah 2: Batas Harga & Durasi (Kartu Pilihan Cepat) */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-[#E6E0D6] bg-[#FAF8F4] p-5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rec-budget" className="text-sm font-bold text-[#181614]">
                    2. Batas harga tiket masuk
                  </Label>
                  <span className="text-sm font-bold tabular-nums text-[#9A3412]">
                    {maxBudgetIdr === 0
                      ? "Gratis"
                      : `Maks Rp${maxBudgetIdr.toLocaleString("id-ID")}`}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {BUDGET_CHOICES.map((opt) => {
                    const selected = maxBudgetIdr === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setMaxBudgetIdr(opt.value);
                        }}
                        className={cn(
                          "rounded-lg px-2.5 py-2 text-xs font-bold transition-all cursor-pointer",
                          selected
                            ? "bg-[#181614] text-[#FAF8F4] shadow-sm"
                            : "border border-[#CFC7B9] bg-white text-[#181614] hover:border-[#181614]"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <Input
                  id="rec-budget"
                  type="number"
                  min={0}
                  step={5000}
                  value={maxBudgetIdr}
                  onChange={(e) => {
                    setActivePreset(null);
                    setMaxBudgetIdr(Math.max(0, Number(e.target.value) || 0));
                  }}
                  className="h-10 bg-white border-[#CFC7B9] font-semibold text-[#181614] tabular-nums"
                />
              </div>

              <div className="space-y-3 rounded-xl border border-[#E6E0D6] bg-[#FAF8F4] p-5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rec-duration" className="text-sm font-bold text-[#181614]">
                    3. Waktu luang tersedia
                  </Label>
                  <span className="text-sm font-bold tabular-nums text-[#9A3412]">
                    {maxDurationMinutes} menit
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DURATION_CHOICES.map((opt) => {
                    const selected = maxDurationMinutes === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setMaxDurationMinutes(opt.value);
                        }}
                        className={cn(
                          "rounded-lg px-2.5 py-2 text-xs font-bold transition-all cursor-pointer",
                          selected
                            ? "bg-[#181614] text-[#FAF8F4] shadow-sm"
                            : "border border-[#CFC7B9] bg-white text-[#181614] hover:border-[#181614]"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { v: "all", l: "Semua Jenis" },
                    { v: "tourism_village", l: "Khusus Desa Wisata" },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => setKindFilter(opt.v)}
                      className={cn(
                        "rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer",
                        kindFilter === opt.v
                          ? "bg-[#9A3412] text-[#FAF8F4]"
                          : "border border-[#CFC7B9] bg-white text-[#181614] hover:border-[#9A3412]"
                      )}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-stretch justify-between gap-4 border-t border-[#EAE4D9] pt-5 sm:flex-row sm:items-center">
              <Label className="flex items-center gap-3 text-sm font-semibold text-[#181614] cursor-pointer">
                <Switch
                  checked={prioritizeAlternative}
                  onCheckedChange={setPrioritizeAlternative}
                />
                <span>Prioritaskan destinasi alternatif yang lebih tenang</span>
              </Label>

              <Button
                type="submit"
                disabled={loadingRecs}
                className="h-12 rounded-xl bg-[#9A3412] px-7 text-sm font-bold text-[#FAF8F4] shadow-[0_8px_20px_-6px_rgba(154,52,18,0.45)] hover:bg-[#7C2D12]"
              >
                {loadingRecs ? "Mencari Rekomendasi..." : "Tampilkan Rekomendasi"}
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Button>
            </div>
          </form>
        </section>

        {/* Hasil Rekomendasi */}
        {loadingRecs ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => void handleRecommend()} />
        ) : !hasSearched ? (
          <div className="panel-elevated rounded-2xl p-10 text-center">
            <Compass className="mx-auto h-8 w-8 text-[#9A3412]" strokeWidth={1.7} />
            <h3 className="mt-3 font-serif text-2xl font-normal text-[#181614]">
              Siap mencarikan rute terbaik untukmu
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#3F3A34]">
              Klik salah satu dari 3 paket gaya jalan di atas atau tekan tombol{" "}
              <strong className="text-[#181614]">Tampilkan Rekomendasi</strong>{" "}
              untuk melihat hasil yang paling cocok.
            </p>
          </div>
        ) : displayedResults.length === 0 ? (
          <EmptyState
            title="Belum ada destinasi yang cocok"
            description="Coba naikkan batas harga tiket atau pilih lebih banyak kategori minat."
          />
        ) : (
          <section className="space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#DFD8CC] pb-4">
              <h2 className="font-serif text-2xl font-normal text-[#181614]">
                Hasil rekomendasi untukmu ({displayedResults.length} destinasi)
              </h2>
              <span className="text-xs font-semibold text-[#3F3A34]">
                Klik + Rencana untuk langsung simpan ke draf 1 jam
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedResults.map((rec) => (
                <DestinationCard
                  key={rec.destination.id}
                  destination={rec.destination}
                  reasonLine={rec.reasons[0]}
                  onAddItinerary={setSelectedForItinerary}
                />
              ))}
            </div>
          </section>
        )}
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
