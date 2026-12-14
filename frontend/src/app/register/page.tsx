"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Compass } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";
import { Reveal } from "@/components/ui/reveal";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 12) {
      setError("Kata sandi minimal 12 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.auth.register(fullName, email, password);
      setUser(res.user);
      toast.success("Akun wisatawan berhasil dibuat.");
      router.push("/itineraries");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal mendaftarkan akun.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between bg-[#FAF9F6] px-6 py-8 sm:px-12 lg:px-16">
        <Logo size="md" />

        <div className="mx-auto w-full max-w-sm space-y-6 py-12">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917]">
              Buat Akun Wisatawan
            </h1>
            <p className="text-sm text-[#6B655E]">
              Simpan destinasi favorit dan susun rencana perjalanan harian Anda
              di Kota Yogyakarta.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Nama Lengkap</Label>
              <Input
                id="fullName"
                required
                minLength={2}
                maxLength={160}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap Anda"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={12}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 12 karakter"
              />
              <p className="text-[11px] text-muted-foreground">
                Gunakan minimal 12 karakter untuk keamanan akun Anda.
              </p>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? "Mendaftarkan..." : "Daftar"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </form>

          <p className="text-center text-sm text-[#6B655E]">
            Sudah memiliki akun?{" "}
            <Link
              href="/login"
              className="font-medium text-[#9A3412] hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </div>

        <p className="text-xs text-[#9C948B]">
          Dinas Pariwisata Kota Yogyakarta
        </p>
      </div>

      <Reveal className="hidden lg:flex flex-col justify-between border-l border-[#E7E5E0] bg-[#EEF4EB] p-10 xl:p-14">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
          <Compass className="h-4 w-4" strokeWidth={1.6} />
          <span>Rencana Perjalanan</span>
        </div>

        <div className="w-full max-w-xl space-y-6">
          <div className="group relative overflow-hidden rounded-2xl border border-white/70 bg-[#ddd2c3] shadow-[0_18px_45px_rgba(49,62,46,.12)]">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img src="/images/kampung-wisata-prawirotaman.jpg" alt="Suasana kampung wisata di Yogyakarta" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d1918]/70 via-transparent to-[#1d1918]/10" />
              <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-[#fffaf2]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-[#456148] backdrop-blur-sm">Ruang untuk dijelajahi</span>
              <div className="absolute bottom-4 left-5 text-white">
                <p className="font-serif text-3xl">Kampung Wisata</p>
                <p className="mt-1 text-xs text-white/80">Temukan cerita dari tiap sudut kota</p>
              </div>
            </div>
          </div>
          <blockquote className="font-serif text-2xl font-normal leading-snug text-[#1C1917] xl:text-3xl">
            &ldquo;Rencanakan kunjungan dari keraton hingga desa wisata dengan
            estimasi waktu dan biaya yang transparan.&rdquo;
          </blockquote>
          <p className="text-sm text-[#6B655E]">
            Akun wisatawan memungkinkan Anda menyimpan beberapa rencana
            perjalanan sekaligus dan melihat rute langsung di peta.
          </p>
        </div>

        <div className="text-xs text-[#6B655E]">
          Gratis untuk seluruh wisatawan Kota Yogyakarta
        </div>
      </Reveal>
    </div>
  );
}
