"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { InternalShell } from "@/components/internal-shell";
import { EmptyState, ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api, type AuditLogItem } from "@/lib/api";
import { formatDateTimeId, safeParseJson } from "@/lib/utils";

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listAuditLogs(page, 30);
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat log audit sistem."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <InternalShell allowedRoles={["system_admin"]} breadcrumb="Log Audit">
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
            Log Audit Sistem
          </h1>
          <p className="text-sm text-[#6B655E]">
            Catatan kronologis aktivitas autentikasi, pengelolaan destinasi, dan
            perubahan konfigurasi.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-96 w-full rounded-xl" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadLogs} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="Belum ada catatan audit"
            description="Aktivitas sistem akan tercatat secara otomatis di sini."
          />
        ) : (
          <>
            <Card className="overflow-hidden">
              <Table className="text-xs">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Waktu</TableHead>
                    <TableHead>Aktor</TableHead>
                    <TableHead>Aksi</TableHead>
                    <TableHead>Entitas</TableHead>
                    <TableHead>ID Entitas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="font-mono">
                  {items.map((log) => (
                    <TableRow
                      key={String(log.id)}
                      onClick={() => setSelectedLog(log)}
                      className="cursor-pointer"
                    >
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {formatDateTimeId(log.createdAt)}
                      </TableCell>
                      <TableCell className="font-sans font-medium text-foreground">
                        {log.actorName ?? log.actorUserId ?? "Sistem"}
                      </TableCell>
                      <TableCell className="text-primary">{log.action}</TableCell>
                      <TableCell className="text-foreground">
                        {log.entityType}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {log.entityId ?? "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <div className="flex items-center justify-between text-xs text-[#6B655E]">
              <span>
                Halaman {page} &bull; Total {total} catatan
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page * 30 >= total}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <Dialog
        open={Boolean(selectedLog)}
        onOpenChange={(open) => !open && setSelectedLog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail Metadata Audit</DialogTitle>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-3 text-xs">
              <p className="font-mono text-[#9A3412]">{selectedLog.action}</p>
              <pre className="max-h-72 overflow-auto rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-3 font-mono text-xs text-[#1C1917]">
                {JSON.stringify(
                  safeParseJson<Record<string, unknown>>(
                    selectedLog.metadata,
                    {}
                  ),
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </InternalShell>
  );
}
