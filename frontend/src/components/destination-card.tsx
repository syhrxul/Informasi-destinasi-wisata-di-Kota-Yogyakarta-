"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Check, ArrowUpRight, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/ui/motion-kit";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/auth-provider";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import {
  api,
  type Destination,
  type ItinerarySummary,
} from "@/lib/api";
import { getReviewStats, REVIEWS_EVENT } from "@/lib/reviews";
import { readGuestItinerary, writeGuestItinerary } from "@/lib/guest-itinerary";
import {
  cn,
  formatDuration,
  formatIdr,
  formatShortAddress,
  resolveDestinationPhotos,
  safeParseJson,
} from "@/lib/utils";

export function DestinationImage({
  photoUrls,
  slug,
  name,
  categoryName,
  className,
}: {
  photoUrls: unknown;
  slug?: string;
  name: string;
  categoryName?: string;
  className?: string;
}) {
  const urls = resolveDestinationPhotos(photoUrls, slug);
  const [failed, setFailed] = useState(false);
  const src = urls[0];

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-[#F2EFE9] text-[#9C948B] px-4 text-center",
          className
        )}
      >
        <MapPin className="h-6 w-6 mb-1.5" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#6B655E] line-clamp-1">
          {categoryName || "Kota Yogyakarta"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

export function AddToItineraryModal({
  destination,
  open,
  onOpenChange,
  onAddGuest,
}: {
  destination: Destination | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddGuest?: (destination: Destination) => boolean;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { isSaved, markSaved } = useItineraryTracker();
  const [itineraries, setItineraries] = useState<ItinerarySummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !user || user.role !== "tourist") return;
    setLoading(true);
    api.itineraries
      .list()
      .then((res) => setItineraries(res.items))
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Gagal memuat daftar rencana perjalanan.");
      })
      .finally(() => setLoading(false));
  }, [open, user]);

  const handleQuickLocalSave = () => {
    if (!destination) return;
    if (onAddGuest) {
      if (onAddGuest(destination)) {
        markSaved(destination.id);
        onOpenChange(false);
      }
      return;
    }
    try {
      const current = readGuestItinerary();
      if (!current?.destinations.some((item) => item.id === destination.id)) {
        writeGuestItinerary({
          title: current?.title ?? "Jelajah Yogyakarta",
          destinations: [
            ...(current?.destinations ?? []),
            { id: destination.id, name: destination.name, slug: destination.slug },
          ],
          saveRequested: current?.saveRequested ?? false,
          ...(current?.itineraryId ? { itineraryId: current.itineraryId } : {}),
        });
      }
      markSaved(destination.id);
      toast.success(`${destination.name} ditambahkan ke draf rencana perjalanan.`);
      onOpenChange(false);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Destinasi tidak dapat ditambahkan ke draf rencana perjalanan."
      );
    }
  };

  const handleSelectItinerary = async (itineraryId: string) => {
    if (!destination) return;
    setAddingId(itineraryId);
    try {
      const detail = await api.itineraries.get(itineraryId);
      const currentIds = detail.stops.map((s) => s.destinationId);
      if (currentIds.includes(destination.id)) {
        markSaved(destination.id);
        toast.info("Destinasi sudah ada di rencana perjalanan ini.");
        onOpenChange(false);
        return;
      }
      await api.itineraries.replaceStops(itineraryId, [...currentIds, destination.id]);
      markSaved(destination.id);
      toast.success(`${destination.name} ditambahkan ke ${detail.title}.`);
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menambahkan destinasi.");
    } finally {
      setAddingId(null);
    }
  };

  const alreadySaved = destination ? isSaved(destination.id) : false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {!user ? "Tambahkan ke Draf Rencana" : "Tambahkan ke Rencana Perjalanan"}
          </DialogTitle>
          <DialogDescription>
            {destination
              ? !user
                ? `Tambahkan ${destination.name} ke draf sementara Anda (tersimpan 1 jam di perangkat ini).`
                : `Simpan ${destination.name} ke daftar kunjungan Anda di Kota Yogyakarta.`
              : "Pilih rencana perjalanan."}
          </DialogDescription>
        </DialogHeader>

        {alreadySaved ? (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-[#6B655E]">
              Destinasi ini sudah tersimpan di rencana perjalanan Anda.
            </p>
            <Button onClick={() => router.push("/itineraries")} className="w-full">
              Lihat Rencana Perjalanan
            </Button>
          </div>
        ) : !user ? (
          <div className="space-y-4 pt-2">
            <Button onClick={handleQuickLocalSave} className="w-full">
              <Plus className="h-4 w-4" strokeWidth={1.8} />
              Tambahkan ke Draf Rencana
            </Button>
            <p className="text-xs text-[#6B655E] text-center">
              Draf tersimpan selama 1 jam di browser; masuk untuk menyimpannya permanen ke akun:
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push("/login")} className="flex-1">
                Masuk
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/register")}
                className="flex-1"
              >
                Daftar Akun
              </Button>
            </div>
          </div>
        ) : user.role !== "tourist" ? (
          <p className="text-sm text-[#6B655E] py-2">
            Penyusunan rencana perjalanan hanya tersedia untuk akun Wisatawan.
          </p>
        ) : loading ? (
          <p className="text-sm text-[#6B655E] py-4">Memuat rencana perjalanan...</p>
        ) : itineraries.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm text-[#6B655E]">
              Anda belum memiliki rencana perjalanan. Buat rencana pertama Anda sekarang.
            </p>
            <Button onClick={() => router.push("/itineraries")} className="w-full">
              Buka Halaman Rencana
            </Button>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pt-1">
            {itineraries.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={addingId === item.id}
                onClick={() => handleSelectItinerary(item.id)}
                className="flex w-full items-center justify-between rounded-lg border border-[#E7E5E0] bg-white px-3.5 py-3 text-left transition-colors hover:bg-[#F2EFE9] disabled:opacity-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1C1917] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#6B655E]">
                    {item.stopCount} destinasi tersimpan
                  </p>
                </div>
                <span className="text-xs font-medium text-primary shrink-0">
                  {addingId === item.id ? "Menyimpan..." : "+ Pilih"}
                </span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function DestinationCard({
  destination,
  onHover,
  onAddItinerary,
  addItineraryLabel = "Rencana",
  reasonLine,
  featured = false,
}: {
  destination: Destination;
  onHover?: (id: string | null) => void;
  onAddItinerary?: (dest: Destination) => void;
  addItineraryLabel?: string;
  reasonLine?: string;
  featured?: boolean;
}) {
  const { isSaved } = useItineraryTracker();
  const saved = isSaved(destination.id);
  const [ratingStats, setRatingStats] = useState(() => getReviewStats(destination.slug));

  useEffect(() => {
    const sync = () => setRatingStats(getReviewStats(destination.slug));
    sync();
    window.addEventListener(REVIEWS_EVENT, sync);
    return () => window.removeEventListener(REVIEWS_EVENT, sync);
  }, [destination.slug]);

  const categories = safeParseJson<Destination["categories"]>(
    destination.categories,
    []
  );
  const badge = destination.isAlternative
    ? { label: "Alternatif Sepi", variant: "sage" as const }
    : destination.kind === "tourism_village"
    ? { label: "Desa Wisata", variant: "default" as const }
    : null;

  return (
    <TiltCard max={featured ? 3.5 : 5} className="h-full rounded-[22px]">
      <article
        onMouseEnter={() => onHover?.(destination.id)}
        onMouseLeave={() => onHover?.(null)}
        className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E7E5E0] bg-white shadow-[0_8px_30px_-18px_rgba(28,25,23,0.18)] transition-all duration-300 hover:border-primary/30 hover:shadow-[0_22px_50px_-22px_rgba(28,25,23,0.28)]"
      >
        <Link
          href={`/destinations/${destination.slug}`}
          className={cn(
            "relative w-full overflow-hidden bg-[#F2EFE9] block",
            featured ? "aspect-[16/11]" : "aspect-[16/10]"
          )}
        >
          <DestinationImage
            photoUrls={destination.photoUrls}
            slug={destination.slug}
            name={destination.name}
            categoryName={categories[0]?.name}
            className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />
          {!reasonLine && badge && (
            <div className="absolute left-3.5 top-3.5">
              <Badge variant={badge.variant} className="shadow-sm backdrop-blur-sm">
                {badge.label}
              </Badge>
            </div>
          )}
          {ratingStats.count > 0 && (
            <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="tabular-nums">{ratingStats.average.toFixed(1).replace(".", ",")}</span>
            </span>
          )}
          <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1C1917] opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
          </span>
        </Link>

        <div className={cn("flex flex-1 flex-col justify-between bg-white", featured ? "p-5 sm:p-6 space-y-3" : "p-4 space-y-2.5")}>
          <div className="space-y-1.5">
            {reasonLine && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#15803D] line-clamp-1">
                <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span className="truncate">{reasonLine}</span>
              </p>
            )}
            <Link href={`/destinations/${destination.slug}`} className="block">
              <h3
                className={cn(
                  "text-[#1C1917] line-clamp-1 group-hover:text-primary transition-colors",
                  featured ? "font-serif text-2xl font-medium tracking-tight" : "text-base font-semibold"
                )}
              >
                {destination.name}
              </h3>
            </Link>
            <p className="text-[13px] text-[#6B655E] line-clamp-1">
              {formatShortAddress(destination.address)} &bull;{" "}
              {formatDuration(destination.visitDurationMinutes)}
            </p>
            {(destination.summary || destination.description) && (
              <p className="pt-0.5 text-[13px] leading-relaxed text-[#57524C] line-clamp-2">
                {destination.summary || destination.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#F2EFE9] pt-3">
            <span className="text-sm font-semibold tabular-nums text-[#1C1917]">
              {formatIdr(destination.ticketPriceIdr)}
            </span>
            {onAddItinerary && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saved}
                className={cn(
                  "h-8 rounded-full px-3 text-xs transition-all",
                  saved
                    ? "border-[#D6D3CD] bg-[#E7E5E0] text-[#78716C] opacity-100 cursor-not-allowed hover:bg-[#E7E5E0] hover:text-[#78716C]"
                    : "hover:border-primary hover:bg-primary hover:text-white"
                )}
                onClick={() => !saved && onAddItinerary(destination)}
              >
                {saved ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    Tersimpan
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                    {addItineraryLabel}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
