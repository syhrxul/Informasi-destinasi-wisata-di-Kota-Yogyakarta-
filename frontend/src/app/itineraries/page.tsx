"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import {
  AddToItineraryModal,
  DestinationCard,
} from "@/components/destination-card";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { formatDateId, formatIdr } from "@/lib/utils";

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
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Draf rencana perjalanan tidak dapat dibaca dari penyimpanan browser."
      );
    }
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
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Status draf rencana perjalanan tidak dapat diperbarui."
        );
      }
    }, Math.max(0, guestDraft.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [guestDraft, syncSavedIds]);

  useEffect(() => {
    if (authLoading || user) return;
    let active = true;
    setDestinationsLoading(true);
    setDestinationsError(null);
    void api.destinations
      .list({ limit: 24 })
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

    let draft: GuestItineraryDraft | null;
    try {
      draft = readGuestItinerary();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Draf rencana perjalanan tidak dapat dibaca dari penyimpanan browser."
      );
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
          : "Destinasi tidak dapat ditambahkan ke draf rencana perjalanan."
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
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Destinasi tidak dapat dihapus dari draf rencana perjalanan."
      );
    }
  };

  const handleSaveGuestDraft = () => {
    if (!guestDraft || guestDraft.destinations.length === 0) return;
    try {
      setGuestDraft(
        writeGuestItinerary({ ...guestDraft, saveRequested: true })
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
        setStartDate("");
        setEndDate("");
        setDailyBudgetIdr("");
        toast.success("Draf rencana perjalanan sementara dibuat. Berlaku selama 1 jam.");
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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="page-enter mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="editorial-panel surface-leaf flex flex-wrap items-end justify-between gap-4 px-6 py-6 sm:px-7">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
              {user ? "Rencana Perjalanan Saya" : "Susun Rencana Perjalanan"}
            </h1>
            <p className="text-sm text-[#6B655E]">
              {user
                ? "Susun urutan destinasi dan pantau estimasi durasi serta anggaran tiket Anda."
                : "Buat rencana perjalanan sementara tanpa login. Draf tersimpan di browser selama 1 jam."}
            </p>
          </div>
          {user?.role === "tourist" ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              Buat Rencana Baru
            </Button>
          ) : !user && !guestDraft ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              Buat Draf Tanpa Login
            </Button>
          ) : null}
        </div>

        {authLoading || loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
        ) : !user ? (
          <div className="space-y-10">
            <section className="rounded-2xl border border-[#E7E5E0] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-primary">
                    <Clock3 className="h-4 w-4" strokeWidth={1.8} />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                      {guestDraft ? "Draf sementara" : "Perencana perjalanan"}
                    </span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#1C1917]">
                    {guestDraft?.title ?? "Mulai susun tanpa login"}
                  </h2>
                  <p className="mt-1 text-sm text-[#6B655E]">
                    {guestDraft
                      ? `${guestDraft.destinations.length} destinasi · Draf tersimpan di browser selama 1 jam.`
                      : "Pilih destinasi di bawah untuk membuat draf rencana perjalanan. Draf akan tersimpan di browser selama 1 jam."}
                  </p>
                </div>
                {guestDraft && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        try {
                          clearGuestItinerary();
                          setGuestDraft(null);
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
                      disabled={guestDraft.destinations.length === 0}
                      onClick={handleSaveGuestDraft}
                    >
                      Masuk untuk Simpan
                    </Button>
                  </div>
                )}
              </div>

              {guestDraft && guestDraft.destinations.length > 0 && (
                <ul className="mt-5 grid gap-2 border-t border-[#E7E5E0] pt-4 sm:grid-cols-2">
                  {guestDraft.destinations.map((destination) => (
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
              )}
            </section>

            <section id="guest-destination-catalog" className="scroll-mt-24 space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                  Tambahkan Destinasi
                </h2>
                <p className="mt-1 text-sm text-[#6B655E]">
                  Pilih destinasi untuk dimasukkan ke rencana perjalanan sementara Anda.
                </p>
              </div>
              {destinationsError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#B91C1C]/20 bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]"
                >
                  {destinationsError}
                </p>
              )}
              {destinationsLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-72 rounded-xl" />
                  ))}
                </div>
              ) : destinations.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {destinations.map((destination) => (
                    <DestinationCard
                      key={destination.id}
                      destination={destination}
                      onAddItinerary={setSelectedDestination}
                      addItineraryLabel="Tambah ke Draf"
                    />
                  ))}
                </div>
              ) : !destinationsError ? (
                <p className="rounded-xl border border-dashed border-[#E7E5E0] bg-white p-6 text-center text-sm text-[#6B655E]">
                  Belum ada destinasi yang dapat ditambahkan.
                </p>
              ) : null}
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
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => (
              <Link key={item.id} href={`/itineraries/${item.id}`} className="group block">
                <Card className="h-full transition-colors duration-200 hover:border-primary/40">
                  <CardContent className="flex h-full flex-col justify-between p-5">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                          {item.title}
                        </h2>
                        <ArrowRight
                          className="h-4 w-4 text-[#9C948B] shrink-0 mt-0.5"
                          strokeWidth={1.6}
                        />
                      </div>
                      {(item.startDate || item.endDate) && (
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>
                            {formatDateId(item.startDate)} &ndash;{" "}
                            {formatDateId(item.endDate)}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-secondary pt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                        <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.6} />
                        {item.stopCount} destinasi
                      </span>
                      {item.dailyBudgetIdr !== null && (
                        <span className="tabular-nums">
                          Anggaran: {formatIdr(item.dailyBudgetIdr)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {user ? "Buat Rencana Perjalanan Baru" : "Buat Draf Rencana"}
            </DialogTitle>
            <DialogDescription>
              {user
                ? "Berikan nama rencana dan rentang tanggal kunjungan Anda."
                : "Beri nama draf rencana perjalanan. Destinasi dapat ditambahkan setelah draf dibuat."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="itin-title">Judul Rencana</Label>
              <Input
                id="itin-title"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Jelajah Pusaka 2 Hari"
              />
            </div>

            {user && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="itin-start">Tanggal Mulai (Opsional)</Label>
                    <Input
                      id="itin-start"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="itin-end">Tanggal Selesai (Opsional)</Label>
                    <Input
                      id="itin-end"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="itin-budget">Anggaran Harian (Rp, Opsional)</Label>
                  <Input
                    id="itin-budget"
                    type="number"
                    min={0}
                    value={dailyBudgetIdr}
                    onChange={(e) => setDailyBudgetIdr(e.target.value)}
                    placeholder="Contoh: 150000"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={creating}>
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
