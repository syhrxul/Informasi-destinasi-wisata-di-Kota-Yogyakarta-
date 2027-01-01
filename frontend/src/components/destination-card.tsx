"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Check, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
          "flex flex-col items-center justify-center bg-[#EFEAE0] text-[#46403A] px-4 text-center",
          className
        )}
      >
        <MapPin className="h-5 w-5 mb-1.5" strokeWidth={1.7} />
        <span className="text-xs font-semibold text-[#3F3A34] line-clamp-1">
          {categoryName || "Kota Yogyakarta"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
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
        toast.error(
          err instanceof Error ? err.message : "Gagal memuat daftar rencana perjalanan."
        );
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
      <DialogContent className="bg-white border-[#DFD8CC] shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif font-normal text-xl text-[#181614]">
            {!user ? "Tambahkan ke Draf Rencana" : "Tambahkan ke Rencana Perjalanan"}
          </DialogTitle>
          <DialogDescription className="text-[#3F3A34]">
            {destination
              ? !user
                ? `Simpan ${destination.name} ke draf sementara (berlaku 1 jam di perangkat ini).`
                : `Pilih rencana perjalanan untuk menambahkan ${destination.name}.`
              : "Pilih rencana perjalanan."}
          </DialogDescription>
        </DialogHeader>

        {alreadySaved ? (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-[#3F3A34]">
              Destinasi ini sudah tersimpan di rencana perjalanan Anda.
            </p>
            <Button
              onClick={() => router.push("/itineraries")}
              className="w-full rounded-xl bg-[#9A3412] hover:bg-[#7C2D12]"
            >
              Lihat Rencana Perjalanan
            </Button>
          </div>
        ) : !user ? (
          <div className="space-y-4 pt-2">
            <Button
              onClick={handleQuickLocalSave}
              className="w-full rounded-xl bg-[#9A3412] hover:bg-[#7C2D12]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Tambahkan ke Draf Sementara
            </Button>
            <p className="text-xs font-medium text-[#3F3A34] text-center">
              Atau masuk sebagai wisatawan untuk menyimpan permanen ke akun Anda:
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push("/login")} className="flex-1 rounded-xl border-[#CFC7B9] text-[#181614]">
                Masuk
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/register")}
                className="flex-1 rounded-xl border-[#CFC7B9] text-[#181614]"
              >
                Daftar Akun
              </Button>
            </div>
          </div>
        ) : user.role !== "tourist" ? (
          <p className="text-sm text-[#3F3A34] py-2">
            Penyusunan rencana perjalanan hanya tersedia untuk akun Wisatawan.
          </p>
        ) : loading ? (
          <p className="text-sm text-[#3F3A34] py-4">Memuat rencana perjalanan...</p>
        ) : itineraries.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm text-[#3F3A34]">
              Anda belum memiliki rencana perjalanan. Buat rencana pertama Anda sekarang.
            </p>
            <Button
              onClick={() => router.push("/itineraries")}
              className="w-full rounded-xl bg-[#9A3412] hover:bg-[#7C2D12]"
            >
              Buka Halaman Rencana
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-64 overflow-y-auto pt-1">
            {itineraries.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={addingId === item.id}
                onClick={() => handleSelectItinerary(item.id)}
                className="flex w-full items-center justify-between rounded-xl border border-[#DFD8CC] bg-[#FAF8F4] px-4 py-3 text-left shadow-xs transition-all hover:border-[#9A3412] hover:bg-white disabled:opacity-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#181614] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs font-medium text-[#3F3A34]">
                    {item.stopCount} destinasi tersimpan
                  </p>
                </div>
                <span className="rounded-md bg-[#9A3412] px-2.5 py-1 text-xs font-semibold text-[#FAF8F4] shrink-0">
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
  const primaryCategory = categories[0]?.name;

  return (
    <article
      onMouseEnter={() => onHover?.(destination.id)}
      onMouseLeave={() => onHover?.(null)}
      className="card-elevated group flex h-full flex-col overflow-hidden rounded-2xl"
    >
      <Link
        href={`/destinations/${destination.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EFEAE0]"
      >
        <DestinationImage
          photoUrls={destination.photoUrls}
          slug={destination.slug}
          name={destination.name}
          categoryName={primaryCategory}
          className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {destination.isAlternative ? (
          <span className="absolute left-3 top-3 rounded-md bg-[#2F5D3A] px-2.5 py-1 text-[11px] font-semibold text-[#FAF8F4] shadow-md">
            Alternatif Sepi
          </span>
        ) : primaryCategory ? (
          <span className="absolute left-3 top-3 rounded-md bg-[#181614]/88 px-2.5 py-1 text-[11px] font-semibold text-[#FAF8F4] shadow-md">
            {primaryCategory}
          </span>
        ) : null}
      </Link>

      <div
        className={cn(
          "flex flex-1 flex-col justify-between",
          featured ? "p-6 gap-4" : "p-5 gap-3"
        )}
      >
        <div className="space-y-1.5">
          {reasonLine && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2F5D3A] line-clamp-1">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              <span className="truncate">{reasonLine}</span>
            </p>
          )}
          <div className="flex items-start justify-between gap-3">
            <Link href={`/destinations/${destination.slug}`} className="min-w-0 flex-1">
              <h3
                className={cn(
                  "text-[#181614] transition-colors group-hover:text-[#9A3412] line-clamp-1",
                  featured
                    ? "font-serif text-2xl font-normal leading-snug"
                    : "text-[17px] font-bold leading-snug"
                )}
              >
                {destination.name}
              </h3>
            </Link>
            {ratingStats.count > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#FAF0E8] px-2 py-0.5 text-xs font-bold text-[#181614] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#D9A441] text-[#D9A441]" />
                {ratingStats.average.toFixed(1).replace(".", ",")}
              </span>
            )}
          </div>
          <p className="text-[13px] font-medium text-[#3F3A34] line-clamp-1">
            {formatShortAddress(destination.address)} &middot;{" "}
            {formatDuration(destination.visitDurationMinutes)}
          </p>
          {(destination.summary || destination.description) && (
            <p className="pt-1 text-[13.5px] leading-relaxed text-[#3F3A34] line-clamp-2">
              {destination.summary || destination.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#EAE4D9] pt-3.5">
          <span className="text-[15px] font-bold tabular-nums text-[#181614]">
            {formatIdr(destination.ticketPriceIdr)}
          </span>
          {onAddItinerary && (
            <button
              type="button"
              disabled={saved}
              aria-disabled={saved}
              onClick={() => !saved && onAddItinerary(destination)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors",
                saved
                  ? "border border-[#C7C2B9] bg-[#D4D0C8] text-[#7D7870] shadow-none cursor-not-allowed select-none"
                  : "bg-[#9A3412] text-[#FAF8F4] shadow-[0_6px_14px_-6px_rgba(154,52,18,0.55)] hover:bg-[#7C2D12] active:bg-[#5B1F0B] cursor-pointer"
              )}
            >
              {saved ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>Tersimpan</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>{addItineraryLabel}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
