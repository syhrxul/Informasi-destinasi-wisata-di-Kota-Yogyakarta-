"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Plus, ArrowRight, Lock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import { DEMO_DESTINATIONS } from "@/lib/demo-data";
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
import { formatDateId, formatIdr } from "@/lib/utils";

export default function ItinerariesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { savedIds, unmarkSaved } = useItineraryTracker();
  const [catalogDestinations, setCatalogDestinations] = useState<Destination[]>(DEMO_DESTINATIONS);

  useEffect(() => {
    if (user || savedIds.size === 0) return;
    api.destinations
      .list({ limit: 50 })
      .then((res) => {
        if (res.items.length > 0) setCatalogDestinations(res.items);
      })
      .catch(() => {});
  }, [user, savedIds]);

  const localSavedDestinations = catalogDestinations.filter((d) => savedIds.has(d.id));
  const [items, setItems] = useState<ItinerarySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dailyBudgetIdr, setDailyBudgetIdr] = useState("");
  const [creating, setCreating] = useState(false);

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
    if (!authLoading) {
      void loadItineraries();
    }
  }, [authLoading, loadItineraries]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Judul rencana perjalanan wajib diisi.");
      return;
    }
    setCreating(true);
    try {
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
              Rencana Perjalanan Saya
            </h1>
            <p className="text-sm text-[#6B655E]">
              Susun urutan destinasi dan pantau estimasi durasi serta anggaran
              tiket Anda.
            </p>
          </div>
          {user?.role === "tourist" && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              Buat Rencana Baru
            </Button>
          )}
        </div>

        {authLoading || loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
        ) : !user ? (
          <div className="space-y-6">
            {localSavedDestinations.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-[#E7E5E0] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                      Rencana Cepat Tersimpan ({localSavedDestinations.length})
                    </h2>
                    <p className="text-xs text-[#6B655E]">
                      Tersimpan di perangkat ini. Hapus destinasi jika ingin menambahkannya kembali.
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-primary">
                    Estimasi Tiket:{" "}
                    {formatIdr(
                      localSavedDestinations.reduce(
                        (sum, d) => sum + (d.ticketPriceIdr ?? 0),
                        0
                      )
                    )}
                  </span>
                </div>
                <ul className="divide-y divide-[#F2EFE9]">
                  {localSavedDestinations.map((dest) => (
                    <li
                      key={dest.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <Link
                        href={`/destinations/${dest.slug}`}
                        className="min-w-0 flex-1 hover:text-primary transition-colors"
                      >
                        <p className="text-sm font-semibold text-[#1C1917] truncate">
                          {dest.name}
                        </p>
                        <p className="text-xs text-[#6B655E] truncate">
                          {dest.address} &bull; {formatIdr(dest.ticketPriceIdr)}
                        </p>
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1 text-xs text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                        onClick={() => {
                          unmarkSaved(dest.id);
                          toast.info(`${dest.name} dihapus dari rencana cepat.`);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                        Hapus
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-dashed border-[#E7E5E0] bg-white p-10 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2EFE9] text-primary">
                <Lock className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <div className="space-y-1">
                <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                  Masuk untuk Menyimpan Rencana Perjalanan
                </h2>
                <p className="mx-auto max-w-md text-sm text-[#6B655E]">
                  Buat atau masuk ke akun wisatawan Anda untuk menyusun rute dan
                  menyimpan daftar destinasi favorit secara permanen.
                </p>
              </div>
              <div className="flex justify-center gap-3 pt-2">
                <Button asChild>
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">Daftar Akun</Link>
                </Button>
              </div>
            </div>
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

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Rencana Perjalanan Baru</DialogTitle>
            <DialogDescription>
              Berikan nama rencana dan rentang tanggal kunjungan Anda.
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

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? "Menyimpan..." : "Buat Rencana"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
