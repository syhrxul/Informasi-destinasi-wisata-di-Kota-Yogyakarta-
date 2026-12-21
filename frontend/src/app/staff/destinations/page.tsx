"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Archive, MapPin } from "lucide-react";
import { toast } from "sonner";
import { InternalShell } from "@/components/internal-shell";
import { MapView } from "@/components/map-view";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Skeleton, StatusBadge } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  api,
  type DestinationCategory,
  type DestinationKind,
  type DestinationWritePayload,
  type OpeningHoursMap,
  type PopularityLevel,
  type StaffDestinationItem,
} from "@/lib/api";
import { formatIdr, safeParseJson } from "@/lib/utils";

const WEEKDAYS = [
  { key: "monday", label: "Senin" },
  { key: "tuesday", label: "Selasa" },
  { key: "wednesday", label: "Rabu" },
  { key: "thursday", label: "Kamis" },
  { key: "friday", label: "Jumat" },
  { key: "saturday", label: "Sabtu" },
  { key: "sunday", label: "Minggu" },
];

const EMPTY_FORM: DestinationWritePayload = {
  slug: "",
  name: "",
  kind: "attraction",
  summary: "",
  description: "",
  address: "",
  photoUrls: [],
  latitude: -7.7956,
  longitude: 110.3695,
  ticketPriceIdr: 0,
  visitDurationMinutes: 90,
  openingHours: {
    monday: [{ open: "08:00", close: "17:00" }],
    tuesday: [{ open: "08:00", close: "17:00" }],
    wednesday: [{ open: "08:00", close: "17:00" }],
    thursday: [{ open: "08:00", close: "17:00" }],
    friday: [{ open: "08:00", close: "17:00" }],
    saturday: [{ open: "08:00", close: "17:00" }],
    sunday: [{ open: "08:00", close: "17:00" }],
  },
  facilities: [],
  accessibilityFeatures: [],
  isAlternative: false,
  popularityLevel: "medium",
  categories: [],
};

export default function StaffDestinationsPage() {
  const [items, setItems] = useState<StaffDestinationItem[]>([]);
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DestinationWritePayload>(EMPTY_FORM);
  const [photoInput, setPhotoInput] = useState("");
  const [facilitiesInput, setFacilitiesInput] = useState("");
  const [accessInput, setAccessInput] = useState("");
  const [defaultOpen, setDefaultOpen] = useState("08:00");
  const [defaultClose, setDefaultClose] = useState("17:00");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [staffRes, catRes] = await Promise.all([
        api.staff.listDestinations(),
        api.categories.list(),
      ]);
      setItems(staffRes.items);
      setCategories(catRes.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat destinasi kelolaan."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPhotoInput("");
    setFacilitiesInput("");
    setAccessInput("");
    setDefaultOpen("08:00");
    setDefaultClose("17:00");
    setModalOpen(true);
  };

  const openEditModal = async (item: StaffDestinationItem) => {
    setEditingId(item.id);
    setModalOpen(true);
    try {
      const full = await api.destinations.getBySlug(item.slug);
      const photos = safeParseJson<string[]>(full.photoUrls, []);
      const facs = safeParseJson<string[]>(full.facilities, []);
      const accs = safeParseJson<string[]>(full.accessibilityFeatures, []);
      const cats = safeParseJson<DestinationCategory[]>(full.categories, []);
      const hours = safeParseJson<OpeningHoursMap>(full.openingHours, {});
      const firstSlot = Object.values(hours).flat()[0];

      setForm({
        slug: full.slug,
        name: full.name,
        kind: full.kind,
        summary: full.summary ?? "",
        description: full.description ?? "",
        address: full.address ?? "",
        photoUrls: photos,
        latitude: full.latitude,
        longitude: full.longitude,
        ticketPriceIdr: full.ticketPriceIdr,
        visitDurationMinutes: full.visitDurationMinutes,
        openingHours: hours,
        facilities: facs,
        accessibilityFeatures: accs,
        isAlternative: full.isAlternative,
        popularityLevel: full.popularityLevel,
        categories: cats.map((c) => c.slug),
      });
      setPhotoInput(photos.join("\n"));
      setFacilitiesInput(facs.join(", "));
      setAccessInput(accs.join(", "));
      if (firstSlot) {
        setDefaultOpen(firstSlot.open);
        setDefaultClose(firstSlot.close);
      }
    } catch {
      setForm({
        ...EMPTY_FORM,
        slug: item.slug,
        name: item.name,
        kind: item.kind,
        summary: item.summary ?? "",
        address: item.address ?? "",
        ticketPriceIdr: item.ticketPriceIdr,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const openingHours: OpeningHoursMap = {};
      if (defaultOpen && defaultClose && defaultOpen !== defaultClose) {
        for (const day of WEEKDAYS) {
          openingHours[day.key] = [{ open: defaultOpen, close: defaultClose }];
        }
      }

      const payload: DestinationWritePayload = {
        ...form,
        slug: form.slug.trim().toLowerCase(),
        name: form.name.trim(),
        summary: form.summary?.trim() || null,
        description: form.description?.trim() || null,
        address: form.address?.trim() || null,
        photoUrls: photoInput
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        facilities: facilitiesInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        accessibilityFeatures: accessInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        openingHours,
      };

      if (editingId) {
        await api.staff.updateDestination(editingId, payload);
        toast.success("Destinasi berhasil diperbarui.");
      } else {
        await api.staff.createDestination(payload);
        toast.success("Destinasi baru berhasil ditambahkan.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan data destinasi."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await api.staff.archiveDestination(id);
      toast.success("Destinasi diarsipkan.");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengarsipkan destinasi."
      );
    }
  };

  const toggleCategory = (slug: string) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(slug)
        ? prev.categories.filter((c) => c !== slug)
        : [...prev.categories, slug],
    }));
  };

  return (
    <InternalShell
      allowedRoles={["tourism_officer", "system_admin"]}
      breadcrumb="Destinasi Kelolaan"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
              Destinasi Kelolaan
            </h1>
            <p className="text-sm text-[#6B655E]">
              Kelola data objek wisata dan desa wisata Kota Yogyakarta.
            </p>
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Tambah Destinasi
          </Button>
        </div>

        {loading ? (
          <Skeleton className="h-80 w-full rounded-xl" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="Belum ada destinasi kelolaan"
            description="Tambahkan destinasi pertama untuk mulai mengisi katalog SapaJogja."
            actionLabel="+ Tambah Destinasi"
            onAction={openCreateModal}
          />
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Nama Destinasi</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verifikasi</TableHead>
                  <TableHead>Tiket</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="font-mono text-xs text-[#9C948B]">
                        /{item.slug}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {item.kind === "tourism_village"
                        ? "Desa Wisata"
                        : "Objek Wisata"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        dotColor={
                          item.status === "published"
                            ? "#15803D"
                            : item.status === "archived"
                            ? "#9C948B"
                            : "#B45309"
                        }
                      >
                        {item.status}
                      </StatusBadge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        dotColor={
                          item.verification === "verified"
                            ? "#15803D"
                            : "#9C948B"
                        }
                      >
                        {item.verification}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="tabular-nums font-medium text-foreground">
                      {formatIdr(item.ticketPriceIdr)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(item)}
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                          Edit
                        </Button>
                        {item.status !== "archived" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive"
                              >
                                <Archive className="h-3.5 w-3.5" strokeWidth={1.6} />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Arsipkan Destinasi?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {item.name} akan disembunyikan dari katalog
                                  publik.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleArchive(item.id)}
                                  className="bg-destructive"
                                >
                                  Arsipkan
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Destinasi" : "Tambah Destinasi Baru"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi destinasi sesuai standar Dinas Pariwisata.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-5 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Nama Destinasi *</label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: val,
                      slug: editingId
                        ? prev.slug
                        : val
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, ""),
                    }));
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Slug URL *</label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="taman-sari-yogyakarta"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Jenis Wisata *</label>
                <Select
                  value={form.kind}
                  onValueChange={(v) =>
                    setForm((prev) => ({ ...prev, kind: v as DestinationKind }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="attraction">Objek Wisata</SelectItem>
                    <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Tingkat Keramaian</label>
                <Select
                  value={form.popularityLevel ?? "medium"}
                  onValueChange={(v) =>
                    setForm((prev) => ({
                      ...prev,
                      popularityLevel: v as PopularityLevel,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Sepi / Rendah</SelectItem>
                    <SelectItem value="medium">Sedang</SelectItem>
                    <SelectItem value="high">Ramai / Tinggi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Harga Tiket (Rp)</label>
                <Input
                  type="number"
                  min={0}
                  value={form.ticketPriceIdr ?? 0}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      ticketPriceIdr: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Durasi Kunjungan (menit)
                </label>
                <Input
                  type="number"
                  min={1}
                  value={form.visitDurationMinutes ?? 60}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      visitDurationMinutes: Number(e.target.value) || 60,
                    }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Alamat Lengkap</label>
              <Input
                value={form.address ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Ringkasan Singkat</label>
              <Input
                value={form.summary ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, summary: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Uraian Lengkap</label>
              <Textarea
                value={form.description ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Jam Buka Harian</label>
                <Input
                  type="time"
                  value={defaultOpen}
                  onChange={(e) => setDefaultOpen(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Jam Tutup Harian</label>
                <Input
                  type="time"
                  value={defaultClose}
                  onChange={(e) => setDefaultClose(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium">Kategori Wisata</label>
              <div className="flex flex-wrap gap-3">
                {categories.map((cat) => (
                  <label
                    key={cat.slug}
                    className="flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <Checkbox
                      checked={form.categories.includes(cat.slug)}
                      onCheckedChange={() => toggleCategory(cat.slug)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Fasilitas (pisahkan dengan koma)
                </label>
                <Input
                  value={facilitiesInput}
                  onChange={(e) => setFacilitiesInput(e.target.value)}
                  placeholder="Parkir, Mushola, Toilet, Pusat Kuliner"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Aksesibilitas (pisahkan dengan koma)
                </label>
                <Input
                  value={accessInput}
                  onChange={(e) => setAccessInput(e.target.value)}
                  placeholder="Jalur kursi roda, Toilet disabilitas"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">
                URL Foto (1 URL http/https per baris)
              </label>
              <Textarea
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                placeholder="https://example.com/foto.jpg"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium">
                Pilih Titik Lokasi pada Peta (Klik peta untuk set koordinat)
              </label>
              <MapView
                selectable={true}
                onSelectCoordinate={(lat, lng) =>
                  setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                }
                markers={
                  form.latitude !== null && form.longitude !== null
                    ? [
                        {
                          id: "selected",
                          name: form.name || "Lokasi Dipilih",
                          latitude: form.latitude,
                          longitude: form.longitude,
                        },
                      ]
                    : []
                }
                heightClassName="h-[220px]"
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  step="any"
                  value={form.latitude ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      latitude: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  placeholder="Latitude"
                  className="font-mono text-xs"
                />
                <Input
                  type="number"
                  step="any"
                  value={form.longitude ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      longitude: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  placeholder="Longitude"
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-3 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-[#1C1917]">
                  Tandai sebagai Destinasi Alternatif Sepi
                </p>
                <p className="text-[11px] text-[#6B655E]">
                  Ditampilkan di sorotan destinasi alternatif penyeimbang keramaian.
                </p>
              </div>
              <Switch
                checked={form.isAlternative}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, isAlternative: checked }))
                }
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-[#E7E5E0] pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Destinasi"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </InternalShell>
  );
}
