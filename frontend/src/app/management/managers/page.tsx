"use client";

import React, { useCallback, useEffect, useState } from "react";
import { UserCheck, Plus } from "lucide-react";
import { toast } from "sonner";
import { InternalShell } from "@/components/internal-shell";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { api, type StaffDestinationItem } from "@/lib/api";

export default function ManagementManagersPage() {
  const [destinations, setDestinations] = useState<StaffDestinationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [userId, setUserId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.staff.listDestinations();
      setDestinations(res.items);
      if (res.items.length > 0 && !destinationId) {
        setDestinationId(res.items[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat daftar destinasi."
      );
    } finally {
      setLoading(false);
    }
  }, [destinationId]);

  useEffect(() => {
    void loadDestinations();
  }, [loadDestinations]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !destinationId) {
      toast.error("ID pengguna pengelola dan destinasi wajib diisi.");
      return;
    }
    setSubmitting(true);
    try {
      await api.management.assignManager(userId.trim(), destinationId);
      toast.success("Pengelola destinasi berhasil ditugaskan.");
      setModalOpen(false);
      setUserId("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menugaskan pengelola."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <InternalShell
      allowedRoles={["tourism_officer", "system_admin"]}
      breadcrumb="Penugasan Pengelola"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
              Penugasan Pengelola Destinasi
            </h1>
            <p className="text-sm text-[#6B655E]">
              Tugaskan akun pengelola destinasi untuk mengajukan pembaruan data
              lokasi wisata.
            </p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Tugaskan Pengelola
          </Button>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadDestinations} />
        ) : destinations.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title="Belum ada destinasi terdaftar"
            description="Tambahkan destinasi terlebih dahulu melalui portal Destinasi Kelolaan."
          />
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Destinasi</TableHead>
                  <TableHead>ID Destinasi</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {destinations.map((dest) => (
                  <TableRow key={dest.id}>
                    <TableCell className="font-medium text-foreground">
                      {dest.name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {dest.id}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setDestinationId(dest.id);
                          setModalOpen(true);
                        }}
                      >
                        Tugaskan
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tugaskan Pengelola Destinasi</DialogTitle>
            <DialogDescription>
              Masukkan UUID akun dengan peran Pengelola Destinasi untuk
              ditautkan ke destinasi.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssign} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">ID Pengguna Pengelola *</label>
              <Input
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="UUID pengguna (peran destination_manager)"
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Destinasi *</label>
              <Select value={destinationId} onValueChange={setDestinationId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih destinasi" />
                </SelectTrigger>
                <SelectContent>
                  {destinations.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Menyimpan..." : "Simpan Penugasan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </InternalShell>
  );
}
