"use client";

import React, { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Clock,
  MapPin,
  Plus,
  Search,
  Ticket,
  Trash2,
  Pencil,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { MapView, type MapMarkerItem } from "@/components/map-view";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/components/auth-provider";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import {
  api,
  type Destination,
  type ItineraryDetail,
} from "@/lib/api";
import { formatDuration, formatIdr, formatShortAddress } from "@/lib/utils";

export default function ItineraryWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { markSaved, unmarkSaved } = useItineraryTracker();

  const [itinerary, setItinerary] = useState<ItineraryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingStops, setSavingStops] = useState(false);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Destination[]>([]);
  const [searching, setSearching] = useState(false);

  const loadItinerary = useCallback(async () => {
    if (!user || user.role !== "tourist") {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.itineraries.get(id);
      setItinerary(data);
      setTitleDraft(data.title);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat rencana perjalanan."
      );
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    if (!authLoading) {
      void loadItinerary();
    }
  }, [authLoading, loadItinerary]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.destinations.list({ q: trimmed, limit: 6 });
        setSearchResults(res.items);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const persistStopIds = async (newIds: string[]) => {
    setSavingStops(true);
    try {
      await api.itineraries.replaceStops(id, newIds);
      const updated = await api.itineraries.get(id);
      setItinerary(updated);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui daftar perhentian."
      );
    } finally {
      setSavingStops(false);
    }
  };

  const handleAddStop = async (dest: Destination) => {
    if (!itinerary) return;
    const currentIds = itinerary.stops.map((s) => s.destinationId);
    if (currentIds.includes(dest.id)) {
      toast.info("Destinasi sudah ada di rencana ini.");
      return;
    }
    await persistStopIds([...currentIds, dest.id]);
    markSaved(dest.id);
    setSearchQuery("");
    setSearchResults([]);
    toast.success(`${dest.name} ditambahkan.`);
  };

  const handleMoveStop = async (index: number, direction: -1 | 1) => {
    if (!itinerary) return;
    const ids = itinerary.stops.map((s) => s.destinationId);
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await persistStopIds(ids);
  };

  const handleRemoveStop = async (destinationId: string) => {
    if (!itinerary) return;
    const ids = itinerary.stops
      .map((s) => s.destinationId)
      .filter((sid) => sid !== destinationId);
    await persistStopIds(ids);
    unmarkSaved(destinationId);
    toast.success("Perhentian dihapus dari rute.");
  };

  const handleSaveTitle = async () => {
    if (!itinerary || !titleDraft.trim()) return;
    try {
      await api.itineraries.update(itinerary.id, { title: titleDraft.trim() });
      setItinerary({ ...itinerary, title: titleDraft.trim() });
      setEditingTitle(false);
      toast.success("Judul rencana diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui judul."
      );
    }
  };

  const handleDeleteItinerary = async () => {
    if (!itinerary) return;
    try {
      await api.itineraries.delete(itinerary.id);
      toast.success("Rencana perjalanan dihapus.");
      router.push("/itineraries");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus rencana."
      );
    }
  };

  const mapMarkers: MapMarkerItem[] = useMemo(() => {
    if (!itinerary) return [];
    return itinerary.stops
      .filter((s) => s.latitude !== null && s.longitude !== null)
      .map((s) => ({
        id: s.destinationId,
        slug: s.slug,
        name: s.name,
        latitude: Number(s.latitude),
        longitude: Number(s.longitude),
        ticketPriceIdr: s.ticketPriceIdr,
        sequenceNumber: s.sequenceNumber,
      }));
  }, [itinerary]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 px-4 py-6 lg:px-6">
        {authLoading || loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="lg:col-span-7 h-[520px] rounded-xl" />
            <Skeleton className="lg:col-span-5 h-[520px] rounded-xl" />
          </div>
        ) : !user || user.role !== "tourist" ? (
          <div className="mx-auto max-w-xl py-12">
            <EmptyState
              title="Akses Terbatas"
              description="Silakan masuk dengan akun wisatawan untuk membuka ruang kerja rencana perjalanan."
              actionLabel="Masuk"
              onAction={() => router.push("/login")}
            />
          </div>
        ) : error || !itinerary ? (
          <div className="mx-auto max-w-xl py-12">
            <ErrorState
              message={error ?? "Rencana perjalanan tidak ditemukan."}
              onRetry={loadItinerary}
            />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Pane (55% ~ 7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-4">
                <Link
                  href="/itineraries"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B655E] hover:text-[#1C1917]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Kembali ke Daftar Rencana
                </Link>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {editingTitle ? (
                    <div className="flex flex-1 items-center gap-2">
                      <Input
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        className="max-w-md"
                      />
                      <Button size="sm" onClick={handleSaveTitle}>
                        <Check className="h-4 w-4" />
                        Simpan
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h1 className="font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
                        {itinerary.title}
                      </h1>
                      <button
                        type="button"
                        onClick={() => setEditingTitle(true)}
                        className="rounded-md p-1.5 text-[#6B655E] hover:bg-[#F2EFE9] hover:text-[#1C1917] cursor-pointer"
                        aria-label="Edit judul"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                  )}

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Hapus Rencana
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Rencana Perjalanan?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Rencana &ldquo;{itinerary.title}&rdquo; beserta seluruh
                          daftar perhentiannya akan dihapus permanen.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteItinerary}
                          className="bg-[#B91C1C] hover:bg-[#991B1B]"
                        >
                          Ya, Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                {/* Summary Strip */}
                <div className="panel-elevated rounded-2xl p-5">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#3F3A34]">
                        Total Destinasi
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xl font-bold tabular-nums text-[#181614]">
                        <MapPin className="h-4 w-4 text-[#9A3412]" strokeWidth={2} />
                        {itinerary.stops.length}
                      </p>
                    </div>
                    <div className="border-l border-[#DFD8CC] pl-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#3F3A34]">
                        Estimasi Durasi
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xl font-bold tabular-nums text-[#181614]">
                        <Clock className="h-4 w-4 text-[#9A3412]" strokeWidth={2} />
                        {itinerary.totalDurationMinutes !== null
                          ? formatDuration(itinerary.totalDurationMinutes)
                          : "Belum lengkap"}
                      </p>
                    </div>
                    <div className="border-l border-[#DFD8CC] pl-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#3F3A34]">
                        Estimasi Tiket
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xl font-bold tabular-nums text-[#9A3412]">
                        <Ticket className="h-4 w-4 text-[#9A3412]" strokeWidth={2} />
                        {itinerary.totalEstimatedCostIdr !== null
                          ? formatIdr(itinerary.totalEstimatedCostIdr)
                          : "Belum lengkap"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline Stops */}
              <div className="space-y-3">
                {itinerary.stops.length === 0 ? (
                  <EmptyState
                    icon={MapPin}
                    title="Belum ada perhentian"
                    description="Gunakan kotak pencarian di bawah untuk menambahkan destinasi ke rute Anda."
                  />
                ) : (
                  itinerary.stops.map((stop, idx) => (
                    <div
                      key={stop.destinationId}
                      className="card-elevated flex items-center justify-between gap-4 rounded-2xl p-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#9A3412] text-xs font-bold text-[#FAF8F4] tabular-nums">
                          {stop.sequenceNumber}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/destinations/${stop.slug}`}
                            className="text-sm font-bold text-[#181614] hover:text-[#9A3412] truncate block"
                          >
                            {stop.name}
                          </Link>
                          <p className="text-xs font-medium text-[#3F3A34] truncate">
                            {formatShortAddress(stop.address)} &bull;{" "}
                            {formatDuration(stop.visitDurationMinutes)} &bull;{" "}
                            <span className="tabular-nums font-bold text-[#181614]">
                              {formatIdr(stop.ticketPriceIdr)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={idx === 0 || savingStops}
                          onClick={() => handleMoveStop(idx, -1)}
                          aria-label="Naikkan urutan"
                        >
                          <ArrowUp className="h-4 w-4" strokeWidth={1.6} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={
                            idx === itinerary.stops.length - 1 || savingStops
                          }
                          onClick={() => handleMoveStop(idx, 1)}
                          aria-label="Turunkan urutan"
                        >
                          <ArrowDown className="h-4 w-4" strokeWidth={1.6} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={savingStops}
                          onClick={() => handleRemoveStop(stop.destinationId)}
                          className="text-[#B91C1C] hover:bg-[#FEF2F2]"
                          aria-label="Hapus perhentian"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Inline Add Stop */}
              <div className="panel-elevated rounded-2xl p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#181614]">
                  Tambah Perhentian ke Rute
                </p>
                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948B]"
                    strokeWidth={1.6}
                  />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik nama destinasi di Yogyakarta untuk ditambahkan..."
                    className="pl-9"
                  />
                </div>
                {searching && (
                  <p className="text-xs text-[#6B655E]">Mencari destinasi...</p>
                )}
                {!searching && searchResults.length > 0 && (
                  <ul className="divide-y divide-[#F2EFE9] rounded-lg border border-[#E7E5E0]">
                    {searchResults.map((dest) => (
                      <li
                        key={dest.id}
                        className="flex items-center justify-between px-3 py-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#1C1917] truncate">
                            {dest.name}
                          </p>
                          <p className="text-xs text-[#6B655E] truncate">
                            {formatShortAddress(dest.address)}
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={savingStops}
                          onClick={() => handleAddStop(dest)}
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                          Tambah
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Right Pane (45% ~ 5 cols) */}
            <div className="lg:col-span-5">
              <div className="panel-elevated overflow-hidden rounded-2xl p-2 lg:sticky lg:top-24">
                <div className="overflow-hidden rounded-xl border border-[#E6E0D6]">
                  <MapView
                    markers={mapMarkers}
                    showPolyline={true}
                    heightClassName="h-[440px] lg:h-[calc(100vh-10rem)]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
