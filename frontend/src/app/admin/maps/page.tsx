"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { InternalShell } from "@/components/internal-shell";
import { ErrorState } from "@/components/state-blocks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton, StatusBadge } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, type MapIntegrationItem } from "@/lib/api";
import { formatDateTimeId } from "@/lib/utils";

export default function AdminMapsPage() {
  const [items, setItems] = useState<MapIntegrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [provider, setProvider] = useState<"google_maps" | "mapbox">(
    "mapbox"
  );
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);

  const loadIntegrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listMapIntegrations();
      setItems(res.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat konfigurasi integrasi peta."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadIntegrations();
  }, [loadIntegrations]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim().length < 8) {
      toast.error("Kunci API minimal 8 karakter.");
      return;
    }
    setSaving(true);
    try {
      await api.admin.setMapIntegration(provider, apiKey.trim());
      toast.success(`Kunci integrasi ${provider} berhasil disimpan.`);
      setApiKey("");
      await loadIntegrations();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan kunci integrasi peta."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <InternalShell allowedRoles={["system_admin"]} breadcrumb="Integrasi Peta">
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
            Integrasi Layanan Peta
          </h1>
          <p className="text-sm text-[#6B655E]">
            Kelola kunci API terenkripsi untuk layanan peta eksternal (Google
            Maps / Mapbox). Peta publik tetap menggunakan OpenStreetMap sebagai
            lapisan dasar.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadIntegrations} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader className="flex-row items-center gap-2 space-y-0 pb-4">
                <KeyRound className="h-4 w-4 text-primary" strokeWidth={1.6} />
                <CardTitle className="text-lg">Perbarui Kunci Provider</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Provider Peta</Label>
                    <Select
                      value={provider}
                      onValueChange={(v) =>
                        setProvider(v as "google_maps" | "mapbox")
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mapbox">Mapbox</SelectItem>
                        <SelectItem value="google_maps">Google Maps</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="map-api-key">API Key Baru</Label>
                    <Input
                      id="map-api-key"
                      type="password"
                      required
                      minLength={8}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Masukkan API key (minimal 8 karakter)"
                      className="font-mono text-xs"
                    />
                  </div>

                  <Button type="submit" disabled={saving}>
                    {saving ? "Menyimpan..." : "Simpan Konfigurasi"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Status Provider Terdaftar</CardTitle>
              </CardHeader>
              <CardContent>
                {items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Belum ada kunci provider peta eksternal yang dikonfigurasi.
                  </p>
                ) : (
                  <ul className="divide-y divide-secondary">
                    {items.map((item) => (
                      <li
                        key={item.provider}
                        className="flex items-center justify-between py-3 text-sm"
                      >
                        <div>
                          <p className="font-mono font-medium text-foreground">
                            {item.provider}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Diperbarui: {formatDateTimeId(item.updatedAt)}
                          </p>
                        </div>
                        <StatusBadge dotColor="#15803D">Terkonfigurasi</StatusBadge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </InternalShell>
  );
}
