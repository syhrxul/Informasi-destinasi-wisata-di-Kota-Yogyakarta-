"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Activity, Database, Search, Sparkles, Compass, Trees } from "lucide-react";
import { InternalShell } from "@/components/internal-shell";
import { ErrorState } from "@/components/state-blocks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton, StatusBadge } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/components/auth-provider";
import {
  api,
  type AnalyticsSummary,
  type SystemHealth,
} from "@/lib/api";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [days, setDays] = useState("30");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summaryPromise = api.analytics.summary(Number(days));
      const healthPromise =
        user?.role === "system_admin"
          ? api.admin.systemHealth().catch(() => null)
          : Promise.resolve(null);

      const [sumData, healthData] = await Promise.all([
        summaryPromise,
        healthPromise,
      ]);
      setSummary(sumData);
      setHealth(healthData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat analitik dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [days, user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <InternalShell
      allowedRoles={["tourism_head", "tourism_officer", "system_admin"]}
      breadcrumb="Dashboard Admin"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-medium text-[#1C1917]">
              Ringkasan Analitik &amp; Kesehatan Sistem
            </h1>
            <p className="text-sm text-[#6B655E]">
              Pantau tren pencarian wisatawan dan performa layanan SapaJogja.
            </p>
          </div>
          <div className="w-44">
            <Select value={days} onValueChange={setDays}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 Hari Terakhir</SelectItem>
                <SelectItem value="30">30 Hari Terakhir</SelectItem>
                <SelectItem value="90">90 Hari Terakhir</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-80 rounded-xl" />
          </div>
        ) : error || !summary ? (
          <ErrorState
            message={error ?? "Data analitik tidak tersedia."}
            onRetry={loadDashboard}
          />
        ) : (
          <>
            {/* 4 KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Total Pencarian</span>
                    <Search className="h-4 w-4 text-primary" strokeWidth={1.6} />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
                    {summary.totals.searches.toLocaleString("id-ID")}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Eksposur Rekomendasi</span>
                    <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.6} />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
                    {summary.totals.recommendationExposures.toLocaleString("id-ID")}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Eksposur Alternatif Sepi</span>
                    <Compass className="h-4 w-4 text-[#15803D]" strokeWidth={1.6} />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
                    {summary.alternativeExposure.toLocaleString("id-ID")}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Eksposur Desa Wisata</span>
                    <Trees className="h-4 w-4 text-primary" strokeWidth={1.6} />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
                    {summary.tourismVillageExposure.toLocaleString("id-ID")}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Chart */}
              <Card className="lg:col-span-8">
                <CardHeader className="pb-4">
                  <CardTitle>Tren Preferensi Kategori</CardTitle>
                </CardHeader>
                <CardContent>
                  {summary.preferenceTrends.length === 0 ? (
                    <p className="py-12 text-center text-sm text-muted-foreground">
                      Belum ada aktivitas pencarian atau rekomendasi dalam rentang
                      waktu ini.
                    </p>
                  ) : (
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={summary.preferenceTrends}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E0" />
                          <XAxis
                            dataKey="categorySlug"
                            tick={{ fontSize: 11, fill: "#6B655E" }}
                          />
                          <YAxis tick={{ fontSize: 11, fill: "#6B655E" }} />
                          <Tooltip />
                          <Bar
                            dataKey="searches"
                            name="Pencarian"
                            fill="#9A3412"
                            radius={[4, 4, 0, 0]}
                          />
                          <Bar
                            dataKey="recommendationRequests"
                            name="Rekomendasi"
                            fill="#15803D"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* System Health */}
              <Card className="lg:col-span-4">
                <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
                  <CardTitle>Kesehatan Sistem</CardTitle>
                  <Activity className="h-4 w-4 text-primary" strokeWidth={1.6} />
                </CardHeader>
                <CardContent>
                  {health ? (
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Status API</span>
                        <StatusBadge
                          dotColor={
                            health.status === "ok" ? "#15803D" : "#B91C1C"
                          }
                        >
                          {health.status === "ok" ? "Healthy" : "Degraded"}
                        </StatusBadge>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Database className="h-3.5 w-3.5" />
                          Database MySQL
                        </span>
                        <StatusBadge
                          dotColor={
                            health.database === "ok" ? "#15803D" : "#B91C1C"
                          }
                        >
                          {health.database === "ok" ? "Terhubung" : "Terputus"}
                        </StatusBadge>
                      </div>
                      {health.uptimeSeconds !== undefined && (
                        <>
                          <Separator />
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Uptime</span>
                            <span className="font-mono text-foreground">
                              {health.uptimeSeconds}s
                            </span>
                          </div>
                        </>
                      )}
                      {health.nodeVersion && (
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Runtime</span>
                          <span className="font-mono text-foreground">
                            {health.nodeVersion}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Detail metrik sistem hanya tersedia untuk System Admin.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </InternalShell>
  );
}
