"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileCheck2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { InternalShell } from "@/components/internal-shell";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Skeleton, StatusBadge } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/components/auth-provider";
import { api, type ChangeRequestItem } from "@/lib/api";
import { cn, formatDateTimeId, safeParseJson } from "@/lib/utils";

const STATUS_TABS: Array<{
  value: "all" | "pending" | "approved" | "rejected";
  label: string;
}> = [
  { value: "pending", label: "Menunggu Tinjauan" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Perlu Revisi" },
  { value: "all", label: "Semua" },
];

export default function ManagementChangeRequestsPage() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("pending");
  const [items, setItems] = useState<ChangeRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<ChangeRequestItem | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [confirmDecision, setConfirmDecision] = useState<
    "approve" | "reject" | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.management.listChangeRequests(statusFilter);
      setItems(res.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar pengajuan perubahan."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleReview = async () => {
    if (!selected || !confirmDecision) return;
    setSubmitting(true);
    try {
      await api.management.reviewChangeRequest(
        selected.id,
        confirmDecision,
        reviewNote.trim() || null
      );
      toast.success(
        confirmDecision === "approve"
          ? "Pengajuan perubahan disetujui."
          : "Pengajuan dikembalikan untuk revisi."
      );
      setConfirmDecision(null);
      setSelected(null);
      setReviewNote("");
      await loadRequests();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memproses peninjauan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canReview =
    user?.role === "tourism_officer" || user?.role === "system_admin";

  const proposedObj = selected
    ? safeParseJson<Record<string, unknown>>(selected.proposedData, {})
    : {};

  return (
    <InternalShell
      allowedRoles={["destination_manager", "tourism_officer", "system_admin"]}
      breadcrumb="Inbox Verifikasi"
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
            Inbox Verifikasi Perubahan Data
          </h1>
          <p className="text-sm text-[#6B655E]">
            Tinjau usulan penambahan atau pembaruan data destinasi dari pengelola.
          </p>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E7E5E0] pb-3">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                statusFilter === tab.value
                  ? "bg-primary-soft text-primary"
                  : "text-[#6B655E] hover:bg-[#F2EFE9]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadRequests} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title="Tidak ada pengajuan pada status ini"
            description="Pengajuan perubahan data dari pengelola destinasi akan muncul di sini."
          />
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Destinasi</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Pengaju</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => {
                  const proposed = safeParseJson<Record<string, unknown>>(
                    item.proposedData,
                    {}
                  );
                  const displayName =
                    item.destinationName ||
                    (typeof proposed.name === "string"
                      ? proposed.name
                      : "Usulan Destinasi Baru");

                  return (
                    <TableRow
                      key={item.id}
                      onClick={() => {
                        setSelected(item);
                        setReviewNote(item.reviewNote ?? "");
                      }}
                      className="cursor-pointer"
                    >
                      <TableCell className="font-medium text-foreground">
                        {displayName}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {item.requestKind === "create"
                          ? "Destinasi Baru"
                          : "Pembaruan"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {item.submittedBy}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDateTimeId(item.submittedAt)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          dotColor={
                            item.status === "approved"
                              ? "#15803D"
                              : item.status === "rejected"
                              ? "#B91C1C"
                              : "#B45309"
                          }
                        >
                          {item.status === "pending"
                            ? "Menunggu"
                            : item.status === "approved"
                            ? "Disetujui"
                            : "Perlu Revisi"}
                        </StatusBadge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      {/* Diff Review Drawer */}
      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <SheetContent className="sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Tinjauan Perubahan Data</SheetTitle>
          </SheetHeader>

          {selected && (
            <div className="space-y-5 py-2">
              <div className="rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-3.5 text-xs space-y-1">
                <p>
                  <span className="text-[#6B655E]">Pengaju:</span>{" "}
                  <span className="font-medium text-[#1C1917]">
                    {selected.submittedBy}
                  </span>
                </p>
                <p>
                  <span className="text-[#6B655E]">Jenis:</span>{" "}
                  <span className="font-medium text-[#1C1917]">
                    {selected.requestKind === "create"
                      ? "Usulan Destinasi Baru"
                      : `Pembaruan (${selected.destinationName ?? "-"})`}
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B655E]">
                  Usulan Perubahan (JSON)
                </h3>
                <pre className="max-h-72 overflow-auto rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-3 font-mono text-xs text-[#1C1917]">
                  {JSON.stringify(proposedObj, null, 2)}
                </pre>
              </div>

              {canReview && selected.status === "pending" && (
                <div className="space-y-4 border-t border-[#E7E5E0] pt-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#1C1917]">
                      Catatan Peninjau (Opsional)
                    </label>
                    <Textarea
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Tuliskan catatan persetujuan atau alasan revisi..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 bg-[#15803D] hover:bg-[#166534]"
                      onClick={() => setConfirmDecision("approve")}
                    >
                      <Check className="h-4 w-4" />
                      Setujui
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 text-[#B91C1C] hover:bg-[#FEF2F2]"
                      onClick={() => setConfirmDecision("reject")}
                    >
                      <X className="h-4 w-4" />
                      Minta Revisi
                    </Button>
                  </div>
                </div>
              )}

              {selected.reviewNote && selected.status !== "pending" && (
                <div className="rounded-lg border border-[#E7E5E0] bg-white p-3.5 text-xs">
                  <p className="font-semibold text-[#1C1917]">Catatan Peninjau</p>
                  <p className="mt-1 text-[#6B655E]">{selected.reviewNote}</p>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={Boolean(confirmDecision)}
        onOpenChange={(open) => !open && setConfirmDecision(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDecision === "approve"
                ? "Setujui Pengajuan Perubahan?"
                : "Kembalikan Pengajuan untuk Revisi?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDecision === "approve"
                ? "Data destinasi akan langsung diterbitkan dan terverifikasi pada katalog publik."
                : "Pengajuan akan ditandai ditolak dan pengelola dapat mengirimkan revisi."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Batal</AlertDialogCancel>
            <AlertDialogAction disabled={submitting} onClick={handleReview}>
              {submitting ? "Memproses..." : "Konfirmasi"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </InternalShell>
  );
}
