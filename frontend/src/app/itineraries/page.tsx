"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock3,
  MapPin,
  Plus,
  ArrowRight,
  Trash2,
  X,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import {
  AddToItineraryModal,
  DestinationCard,
} from "@/components/destination-card";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/auth-provider";
import { api, type Destination, type ItinerarySummary } from "@/lib/api";
import {
  clearGuestItinerary,
  readGuestItinerary,
  writeGuestItinerary,
  type GuestItineraryDraft,
} from "@/lib/guest-itinerary";
import {
  formatDateId,
  formatDuration,
  formatIdr,
  resolveDestinationPhotos,
} from "@/lib/utils";

export default function ItinerariesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { markSaved, unmarkSaved, syncSavedIds } = useItineraryTracker();

  const [items, setItems] = useState<ItinerarySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dailyBudgetIdr, setDailyBudgetIdr] = useState("");
  const [creating, setCreating] = useState(false);

  const importingGuestDraft = useRef(false);
  const [guestDraft, setGuestDraft] = useState<GuestItineraryDraft | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destinationsLoading, setDestinationsLoading] = useState(false);
  const [destinationsError, setDestinationsError] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] =
    useState<Destination | null>(null);

  useEffect(() => {
    try {
      setGuestDraft(readGuestItinerary());
    } catch {}
  }, []);

  useEffect(() => {
    if (!guestDraft) return;
    const timeout = window.setTimeout(() => {
      try {
        const current = readGuestItinerary();
        setGuestDraft(current);
        if (!current) {
          syncSavedIds([]);
          toast.info("Draf rencana perjalanan sementara telah kedaluwarsa.");
        }
      } catch {}
    }, Math.max(0, guestDraft.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [guestDraft, syncSavedIds]);

  useEffect(() => {
    if (authLoading || user) return;
    let active = true;
    setDestinationsLoading(true);
    setDestinationsError(null);
    void api.destinations
      .list({ limit: 50 })
      .then((res) => {
        if (active) setDestinations(res.items);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setDestinationsError(
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar destinasi."
        );
      })
      .finally(() => {
        if (active) setDestinationsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const loadItineraries = useCallback(async () => {
    if (!user || user.role !== "tourist") {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.itineraries.list();
      setItems(res.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar rencana perjalanan."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "tourist") {
      void loadItineraries();
      return;
    }
    if (importingGuestDraft.current) return;

    let draft: GuestItineraryDraft | null = null;
    try {
      draft = readGuestItinerary();
    } catch {
      void loadItineraries();
      return;
    }

    if (!draft?.saveRequested) {
      void loadItineraries();
      return;
    }

    importingGuestDraft.current = true;
    setLoading(true);
    void (async () => {
      let itineraryId = draft.itineraryId;
      if (!itineraryId) {
        const created = await api.itineraries.create({ title: draft.title });
        itineraryId = created.id;
        draft = writeGuestItinerary({ ...draft, itineraryId });
      }

      await api.itineraries.replaceStops(
        itineraryId,
        draft.destinations.map((destination) => destination.id)
      );
      clearGuestItinerary();
      toast.success("Draf rencana perjalanan berhasil disimpan ke akun Anda.");
      router.replace(`/itineraries/${itineraryId}`);
    })().catch((err: unknown) => {
      importingGuestDraft.current = false;
      toast.error(
        err instanceof Error
          ? err.message
          : "Draf rencana perjalanan gagal disimpan ke akun."
      );
      void loadItineraries();
    });
  }, [authLoading, loadItineraries, router, user]);

  const orderedDestinations = useMemo(() => {
    return [...destinations].sort((a, b) => {
      const aHasPhoto = resolveDestinationPhotos(a.photoUrls, a.slug).length > 0 ? 1 : 0;
      const bHasPhoto = resolveDestinationPhotos(b.photoUrls, b.slug).length > 0 ? 1 : 0;
      if (bHasPhoto !== aHasPhoto) return bHasPhoto - aHasPhoto;
      return a.name.localeCompare(b.name, "id");
    });
  }, [destinations]);

  // Hitung estimasi biaya & durasi otomatis untuk draf tamu
  const guestMetrics = useMemo(() => {
    if (!guestDraft || guestDraft.destinations.length === 0) {
      return { totalCost: 0, totalMinutes: 0 };
    }
    const byId = new Map(destinations.map((d) => [d.id, d]));
    let totalCost = 0;
    let totalMinutes = 0;
    for (const item of guestDraft.destinations) {
      const full = byId.get(item.id);
      if (full) {
        totalCost += full.ticketPriceIdr ?? 0;
        totalMinutes += full.visitDurationMinutes ?? 0;
      }
    }
    return { totalCost, totalMinutes };
  }, [guestDraft, destinations]);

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
      setGuestDraft(next);
      markSaved(destination.id);
      toast.success(`${destination.name} ditambahkan ke draf rencana perjalanan.`);
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Destinasi tidak dapat ditambahkan ke draf."
      );
      return false;
    }
  };

  const removeGuestDestination = (destinationId: string) => {
    if (!guestDraft) return;
    try {
      const remaining = guestDraft.destinations.filter(
        (destination) => destination.id !== destinationId
      );
      unmarkSaved(destinationId);
      setGuestDraft(
        writeGuestItinerary({
          ...guestDraft,
          destinations: remaining,
        })
      );
    } catch {}
  };

  const handleSaveGuestDraft = () => {
    if (!guestDraft || guestDraft.destinations.length === 0) return;
    try {
      setGuestDraft(
        writeGuestItinerary({ ...guestDraft, saveRequested: true })
      );
      toast.info(
        "Masuk atau daftar sebagai wisatawan untuk menyimpan rencana perjalanan."
      );
      router.push("/login");
    } catch {}
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Judul rencana perjalanan wajib diisi.");
      return;
    }
    setCreating(true);
    try {
      if (!user) {
        const draft = writeGuestItinerary({
          title: title.trim(),
          destinations: [],
          saveRequested: false,
        });
        setGuestDraft(draft);
        syncSavedIds([]);
        setCreateOpen(false);
        setTitle("");
        toast.success("Draf rencana sementara dibuat. Berlaku selama 1 jam.");
        return;
      }

      const budget =
        dailyBudgetIdr.trim() !== "" ? Number(dailyBudgetIdr) : null;
      const res = await api.itineraries.create({
        title: title.trim(),
        startDate: startDate || null,
        endDate: endDate || null,
        dailyBudgetIdr: budget,
      });
      toast.success("Rencana perjalanan dibuat.");
      setCreateOpen(false);
      setTitle("");
      setStartDate("");
      setEndDate("");
      setDailyBudgetIdr("");
      router.push(`/itineraries/${res.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal membuat rencana perjalanan."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <Navbar />

      {/* Header + Panduan 3 Langkah Mudah untuk Pemula */}
      <section className="relative overflow-hidden border-b border-[#DFD8CC] bg-[#F2EEE6]">
        <BatikBandTexture pattern="parang" tone="stone" />
        <WayangFigure
          figure="gunungan"
          tone="paper"
          className="-right-2 top-1 h-[150px] w-[120px] opacity-80 lg:right-2 lg:top-2 lg:h-[270px] lg:w-[210px] lg:opacity-100"
        />
        <BatikSectionDivider className="absolute inset-x-0 bottom-0" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-10 lg:px-12">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h1 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-[2.5rem]">
                {user ? "Rencana Perjalanan Saya" : "Susun Rencana Perjalanan"}
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-[#3F3A34]">
                {user
                  ? "Atur urutan destinasi, lihat rute di peta, dan pantau estimasi durasi serta tiket Anda."
                  : "Langsung pilih destinasi di bawah tanpa perlu login dulu. Draf tersimpan di browser selama 1 jam."}
              </p>
            </div>
            {user?.role === "tourist" ? (
              <Button
                onClick={() => setCreateOpen(true)}
                className="h-11 rounded-xl bg-[#9A3412] px-5 font-bold text-[#FAF8F4] shadow-[0_8px_20px_-6px_rgba(154,52,18,0.45)] hover:bg-[#7C2D12]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} />
                Buat Rencana Baru
              </Button>
            ) : !user && !guestDraft ? (
              <Button
                onClick={() => setCreateOpen(true)}
                className="h-11 rounded-xl bg-[#9A3412] px-5 font-bold text-[#FAF8F4] shadow-[0_8px_20px_-6px_rgba(154,52,18,0.45)] hover:bg-[#7C2D12]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} />
                Beri Nama Draf
              </Button>
            ) : null}
          </div>

          {/* 3 Kartu Panduan Alur untuk Pemula */}
          <div className="mt-5 grid gap-3 sm:mt-7 sm:gap-4 md:grid-cols-3">
            {[
              {
                num: "1",
                title: "Pilih destinasi favorit",
                text: "Klik tombol Tambah ke Draf pada kartu destinasi mana pun yang ingin dikunjungi.",
              },
              {
                num: "2",
                title: "Pantau tiket & durasi",
                text: "Total tarif tiket masuk dan lama kunjungan otomatis terhitung di kotak draf.",
              },
              {
                num: "3",
                title: "Simpan ke akun (opsional)",
                text: "Masuk sebagai wisatawan kapan saja untuk menyimpan permanen dan melihat peta rute.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="panel-elevated flex items-start gap-3.5 rounded-2xl p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#9A3412] text-sm font-bold text-[#FAF8F4]">
                  {step.num}
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#181614]">{step.title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#3F3A34]">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-5 py-10 sm:px-8 lg:px-12"
      >
        {authLoading || loading ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : !user ? (
          <div className="space-y-12">
            {/* Panel Draf Tamu Timbul */}
            <section className="panel-elevated rounded-2xl p-6 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#9A3412]">
                    <Clock3 className="h-4 w-4" strokeWidth={2} />
                    <span>
                      {guestDraft
                        ? "Draf sementara aktif (berlaku 1 jam di browser)"
                        : "Belum ada destinasi dipilih"}
                    </span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-normal text-[#181614]">
                    {guestDraft?.title ?? "Mulai susun draf perjalananmu"}
                  </h2>
                </div>

                {guestDraft && (
                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      variant="outline"
                      className="rounded-xl border-[#CFC7B9] font-bold text-[#181614]"
                      onClick={() => {
                        clearGuestItinerary();
                        setGuestDraft(null);
                        syncSavedIds([]);
                      }}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                      Hapus Draf
                    </Button>
                    <Button
                      disabled={guestDraft.destinations.length === 0}
                      onClick={handleSaveGuestDraft}
                      className="rounded-xl bg-[#9A3412] font-bold text-[#FAF8F4] hover:bg-[#7C2D12]"
                    >
                      Masuk untuk Simpan Permanen
                    </Button>
                  </div>
                )}
              </div>

              {guestDraft && guestDraft.destinations.length > 0 && (
                <>
                  {/* Strip Estimasi Otomatis */}
                  <div className="mt-5 grid gap-3 rounded-xl border border-[#E6E0D6] bg-[#FAF8F4] p-4 sm:grid-cols-3">
                    <div className="flex items-center gap-2.5 text-sm">
                      <MapPin className="h-4 w-4 text-[#9A3412]" />
                      <span className="font-medium text-[#3F3A34]">Total tujuan:</span>
                      <strong className="font-bold text-[#181614] tabular-nums">
                        {guestDraft.destinations.length} tempat
                      </strong>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm">
                      <Clock3 className="h-4 w-4 text-[#9A3412]" />
                      <span className="font-medium text-[#3F3A34]">Estimasi waktu:</span>
                      <strong className="font-bold text-[#181614] tabular-nums">
                        {guestMetrics.totalMinutes > 0
                          ? formatDuration(guestMetrics.totalMinutes)
                          : "—"}
                      </strong>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm">
                      <Ticket className="h-4 w-4 text-[#9A3412]" />
                      <span className="font-medium text-[#3F3A34]">Estimasi tiket:</span>
                      <strong className="font-bold text-[#9A3412] tabular-nums">
                        {formatIdr(guestMetrics.totalCost)}
                      </strong>
                    </div>
                  </div>

                  <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {guestDraft.destinations.map((destination, idx) => (
                      <li
                        key={destination.id}
                        className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#E6E0D6] bg-white px-3.5 py-2.5 shadow-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#181614] text-xs font-bold text-[#FAF8F4] tabular-nums">
                            {idx + 1}
                          </span>
                          <Link
                            href={`/destinations/${destination.slug}`}
                            className="truncate text-sm font-bold text-[#181614] hover:text-[#9A3412]"
                          >
                            {destination.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeGuestDestination(destination.id)}
                          aria-label={`Hapus ${destination.name} dari draf`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#3F3A34] hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
                        >
                          <X className="h-4 w-4" strokeWidth={2} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            {/* Katalog Pilih Destinasi */}
            <section id="guest-destination-catalog" className="scroll-mt-24 space-y-5">
              <div className="border-b border-[#DFD8CC] pb-4">
                <h2 className="font-serif text-2xl font-normal text-[#181614] sm:text-3xl">
                  Pilih destinasi untuk ditambahkan
                </h2>
                <p className="mt-1 text-sm text-[#3F3A34]">
                  Klik tombol <strong className="text-[#181614]">+ Tambah ke Draf</strong> pada destinasi yang ingin Anda kunjungi.
                </p>
              </div>

              {destinationsError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
                >
                  {destinationsError}
                </p>
              )}

              {destinationsLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton key={i} className="h-80 rounded-2xl" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {orderedDestinations.map((destination) => (
                    <DestinationCard
                      key={destination.id}
                      destination={destination}
                      onAddItinerary={setSelectedDestination}
                      addItineraryLabel="Tambah ke Draf"
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : user.role !== "tourist" ? (
          <EmptyState
            title="Khusus Akun Wisatawan"
            description="Penyusunan rencana perjalanan pribadi hanya tersedia untuk peran Wisatawan."
            actionLabel="Jelajahi Destinasi"
            onAction={() => router.push("/destinations")}
          />
        ) : error ? (
          <ErrorState message={error} onRetry={loadItineraries} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Belum ada rencana perjalanan"
            description="Mulai dengan membuat rencana perjalanan baru dan tambahkan destinasi pilihan Anda."
            actionLabel="+ Buat Rencana Baru"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/itineraries/${item.id}`}
                className="card-elevated group flex flex-col justify-between rounded-2xl p-6"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-xl font-normal text-[#181614] group-hover:text-[#9A3412] transition-colors">
                      {item.title}
                    </h2>
                    <ArrowRight
                      className="h-4 w-4 text-[#9A3412] shrink-0 mt-1 transition-transform group-hover:translate-x-1"
                      strokeWidth={2}
                    />
                  </div>
                  {(item.startDate || item.endDate) && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#3F3A34]">
                      <Calendar className="h-3.5 w-3.5 text-[#9A3412]" />
                      <span>
                        {formatDateId(item.startDate)} &ndash;{" "}
                        {formatDateId(item.endDate)}
                      </span>
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#EAE4D9] pt-4 text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-[#181614] tabular-nums">
                    <MapPin className="h-3.5 w-3.5 text-[#9A3412]" />
                    {item.stopCount} destinasi
                  </span>
                  {item.dailyBudgetIdr !== null && (
                    <span className="font-bold tabular-nums text-[#3F3A34]">
                      Anggaran: {formatIdr(item.dailyBudgetIdr)}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />

      <AddToItineraryModal
        destination={selectedDestination}
        open={Boolean(selectedDestination)}
        onAddGuest={addGuestDestination}
        onOpenChange={(open) => {
          if (!open) setSelectedDestination(null);
        }}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-white border-[#DFD8CC]">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-normal text-[#181614]">
              {user ? "Buat Rencana Perjalanan Baru" : "Beri Nama Draf Rencana"}
            </DialogTitle>
            <DialogDescription className="text-[#3F3A34]">
              {user
                ? "Berikan nama rencana dan rentang tanggal kunjungan Anda."
                : "Beri nama draf rencana perjalanan Anda. Destinasi dapat langsung dipilih setelahnya."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="itin-title" className="font-bold text-[#181614]">
                Judul Rencana
              </Label>
              <Input
                id="itin-title"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Jelajah Pusaka 2 Hari"
                className="border-[#CFC7B9]"
              />
            </div>

            {user && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="itin-start" className="font-bold text-[#181614]">
                      Tanggal Mulai (Opsional)
                    </Label>
                    <Input
                      id="itin-start"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="border-[#CFC7B9]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="itin-end" className="font-bold text-[#181614]">
                      Tanggal Selesai (Opsional)
                    </Label>
                    <Input
                      id="itin-end"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="border-[#CFC7B9]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="itin-budget" className="font-bold text-[#181614]">
                    Anggaran Harian (Rp, Opsional)
                  </Label>
                  <Input
                    id="itin-budget"
                    type="number"
                    min={0}
                    value={dailyBudgetIdr}
                    onChange={(e) => setDailyBudgetIdr(e.target.value)}
                    placeholder="Contoh: 150000"
                    className="border-[#CFC7B9]"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border-[#CFC7B9] text-[#181614]"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={creating}
                className="rounded-xl bg-[#9A3412] font-bold hover:bg-[#7C2D12]"
              >
                {creating
                  ? "Menyimpan..."
                  : user
                  ? "Buat Rencana"
                  : "Buat Draf"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
