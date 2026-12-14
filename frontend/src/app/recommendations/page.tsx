"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, Sliders } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  AddToItineraryModal,
  DestinationCard,
} from "@/components/destination-card";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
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
  type DestinationRecommendation,
} from "@/lib/api";
import { cn } from "@/lib/utils";

export default function RecommendationsPage() {
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [maxBudgetIdr, setMaxBudgetIdr] = useState<number>(50000);
  const [maxDurationMinutes, setMaxDurationMinutes] = useState<number>(240);
  const [prioritizeAlternative, setPrioritizeAlternative] = useState(true);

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
    setSelectedInterests((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleRecommend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (selectedInterests.length === 0) {
      toast.error("Pilih minimal 1 kategori minat terlebih dahulu.");
      return;
    }

    setLoadingRecs(true);
    setError(null);
    setHasSearched(true);
    try {
      const res = await api.recommendations.recommend({
        interests: selectedInterests,
        maxBudgetIdr,
        maxDurationMinutes,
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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="page-enter mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="grain relative isolate overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-[#FBF4E8] sm:px-10 sm:py-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="orb -right-16 -top-16 h-64 w-64 bg-primary-glow/35" />
            <div className="batik-kawung absolute inset-0 text-[#F3C77A] opacity-[0.06]" />
          </div>
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-[#F3C77A]">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
              Perjalanan yang terasa milikmu
            </p>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#FBF4E8] sm:text-4xl">
              Rekomendasi Sesuai{" "}
              <span className="text-gilded italic">Gaya Perjalananmu</span>
            </h1>
            <p className="text-sm leading-relaxed text-[#E9D8BF]/75 sm:text-base">
              Atur anggaran, waktu luang, dan preferensi suasana untuk mendapatkan
              saran destinasi terbaik di Kota Yogyakarta.
            </p>
          </div>
        </div>

        {/* Preferences Panel */}
        <Card className="border-white/80 bg-white/90">
          <CardContent className="p-6">
            <form onSubmit={handleRecommend} className="space-y-6">
              <div className="space-y-2.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Pilih Minat (1–10 kategori)
                </Label>
                {loadingCats ? (
                  <div className="flex gap-2">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-8 w-24 rounded-full" />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const selected = selectedInterests.includes(cat.slug);
                      return (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => toggleInterest(cat.slug)}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                            selected
                              ? "border-primary bg-primary-soft text-primary"
                              : "border-border bg-background text-muted-foreground hover:bg-muted"
                          )}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground">Jenis Wisata</Label>
                  <Select value={kindFilter} onValueChange={setKindFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Jenis</SelectItem>
                      <SelectItem value="attraction">Objek Wisata</SelectItem>
                      <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rec-budget" className="text-muted-foreground">
                    Batas Harga Tiket (Rp)
                  </Label>
                  <Input
                    id="rec-budget"
                    type="number"
                    min={0}
                    step={5000}
                    value={maxBudgetIdr}
                    onChange={(e) => setMaxBudgetIdr(Math.max(0, Number(e.target.value) || 0))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rec-duration" className="text-muted-foreground">
                    Durasi Tersedia (menit)
                  </Label>
                  <Input
                    id="rec-duration"
                    type="number"
                    min={15}
                    max={10080}
                    step={15}
                    value={maxDurationMinutes}
                    onChange={(e) =>
                      setMaxDurationMinutes(Math.max(15, Number(e.target.value) || 60))
                    }
                  />
                </div>

                <div className="flex items-end">
                  <Label className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2.5 cursor-pointer">
                    <span>Prioritaskan alternatif sepi</span>
                    <Switch
                      checked={prioritizeAlternative}
                      onCheckedChange={setPrioritizeAlternative}
                    />
                  </Label>
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button type="submit" disabled={loadingRecs}>
                  <Sparkles className="h-4 w-4" strokeWidth={1.6} />
                  {loadingRecs ? "Mencari Rekomendasi..." : "Tampilkan Rekomendasi"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {loadingRecs ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => void handleRecommend()} />
        ) : !hasSearched ? (
          <EmptyState
            icon={Sliders}
            title="Atur Preferensi Anda"
            description="Pilih kategori minat dan batas anggaran di atas, lalu tekan Tampilkan Rekomendasi."
          />
        ) : displayedResults.length === 0 ? (
          <EmptyState
            title="Belum ada destinasi yang cocok"
            description="Coba naikkan batas anggaran atau pilih lebih banyak kategori minat."
          />
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[#6B655E]">
              Ditemukan{" "}
              <span className="font-semibold text-[#1C1917] tabular-nums">
                {displayedResults.length}
              </span>{" "}
              rekomendasi destinasi
            </p>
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
          </div>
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
