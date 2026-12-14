"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/auth-provider";
import {
  api,
  type Destination,
  type ItinerarySummary,
} from "@/lib/api";
import {
  cn,
  formatDuration,
  formatIdr,
  formatShortAddress,
  safeParseJson,
} from "@/lib/utils";

export function DestinationImage({
  photoUrls,
  name,
  categoryName,
  className,
}: {
  photoUrls: unknown;
  name: string;
  categoryName?: string;
  className?: string;
}) {
  const urls = safeParseJson<string[]>(photoUrls, []);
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
}: {
  destination: Destination | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [itineraries, setItineraries] = useState<ItinerarySummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (!open || !user || user.role !== "tourist") return;
    setLoading(true);
    api.itineraries
      .list()
      .then((res) => setItineraries(res.items))
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Gagal memuat daftar itinerary.");
      })
      .finally(() => setLoading(false));
  }, [open, user]);

  const handleSelectItinerary = async (itineraryId: string) => {
    if (!destination) return;
    setAddingId(itineraryId);
    try {
      const detail = await api.itineraries.get(itineraryId);
      const currentIds = detail.stops.map((s) => s.destinationId);
      if (currentIds.includes(destination.id)) {
        toast.info("Destinasi sudah ada di rencana perjalanan ini.");
        onOpenChange(false);
        return;
      }
      await api.itineraries.replaceStops(itineraryId, [...currentIds, destination.id]);
      toast.success(`${destination.name} ditambahkan ke ${detail.title}.`);
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menambahkan destinasi.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambahkan ke Itinerary</DialogTitle>
          <DialogDescription>
            {destination
              ? `Pilih rencana perjalanan untuk menambahkan ${destination.name}.`
              : "Pilih rencana perjalanan."}
          </DialogDescription>
        </DialogHeader>

        {!user ? (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-[#6B655E]">
              Masuk sebagai wisatawan terlebih dahulu untuk menyimpan destinasi ke
              rencana perjalanan Anda.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => router.push("/login")} className="flex-1">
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
            Penyusunan itinerary hanya tersedia untuk akun Wisatawan.
          </p>
        ) : loading ? (
          <p className="text-sm text-[#6B655E] py-4">Memuat rencana perjalanan...</p>
        ) : itineraries.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm text-[#6B655E]">
              Anda belum memiliki rencana perjalanan. Buat rencana pertama Anda sekarang.
            </p>
            <Button onClick={() => router.push("/itineraries")} className="w-full">
              Buka Halaman Itinerary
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
                <span className="text-xs font-medium text-[#9A3412] shrink-0">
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
  reasonLine,
}: {
  destination: Destination;
  onHover?: (id: string | null) => void;
  onAddItinerary?: (dest: Destination) => void;
  reasonLine?: string;
}) {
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
    <article
      onMouseEnter={() => onHover?.(destination.id)}
      onMouseLeave={() => onHover?.(null)}
      className="group soft-lift flex flex-col overflow-hidden rounded-xl border border-[#E7E5E0] bg-white transition-colors hover:border-[#D6D3CD]"
    >
      <Link
        href={`/destinations/${destination.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2EFE9] block"
      >
        <DestinationImage
          photoUrls={destination.photoUrls}
          name={destination.name}
          categoryName={categories[0]?.name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 space-y-2.5 bg-white">
        <div className="space-y-1.5">
          {reasonLine && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#15803D] line-clamp-1">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span className="truncate">{reasonLine}</span>
            </p>
          )}
          {!reasonLine && badge && (
            <Badge variant={badge.variant}>{badge.label}</Badge>
          )}
          <Link href={`/destinations/${destination.slug}`} className="block">
            <h3 className="text-base font-semibold text-[#1C1917] line-clamp-1 group-hover:text-[#9A3412] transition-colors">
              {destination.name}
            </h3>
          </Link>
          <p className="text-[13px] text-[#6B655E] line-clamp-1">
            {formatShortAddress(destination.address)} &bull;{" "}
            {formatDuration(destination.visitDurationMinutes)}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-[#F2EFE9] pt-2.5">
          <span className="text-sm font-semibold tabular-nums text-[#1C1917]">
            {formatIdr(destination.ticketPriceIdr)}
          </span>
          {onAddItinerary && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => onAddItinerary(destination)}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
              Itinerary
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
