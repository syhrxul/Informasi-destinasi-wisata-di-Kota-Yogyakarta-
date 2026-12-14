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
import { api, getDefaultRouteForRole } from "@/lib/api";
import { Reveal } from "@/components/ui/reveal";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.auth.login(email, password);
      setUser(res.user);
      toast.success(`Selamat datang, ${res.user.fullName}`);
      router.push(getDefaultRouteForRole(res.user.role));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal masuk ke akun Anda.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: Form */}
      <div className="flex flex-col justify-between bg-[#FAF9F6] px-6 py-8 sm:px-12 lg:px-16">
        <Logo size="md" />

        <div className="mx-auto w-full max-w-sm space-y-6 py-12">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917]">
              Masuk ke JogjaLoka
            </h1>
            <p className="text-sm text-[#6B655E]">
              Kelola rencana perjalanan atau akses portal pengelola destinasi.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? "Memproses..." : "Masuk"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </form>

          <p className="text-center text-sm text-[#6B655E]">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-medium text-[#9A3412] hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </div>

        <p className="text-xs text-[#9C948B]">
          Dinas Pariwisata Kota Yogyakarta
        </p>
      </div>

      {/* Right: Editorial Panel */}
      <Reveal className="hidden lg:flex flex-col justify-between border-l border-[#E7E5E0] bg-[#EEF1F8] p-10 xl:p-14">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
          <Compass className="h-4 w-4" strokeWidth={1.6} />
          <span>Kota Yogyakarta</span>
        </div>

        <div className="w-full max-w-xl space-y-6">
          <div className="group relative overflow-hidden rounded-2xl border border-white/70 bg-[#ddd2c3] shadow-[0_18px_45px_rgba(49,42,61,.12)]">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img src="/images/taman-sari-yogyakarta.jpg" alt="Taman Sari, kawasan bersejarah di Yogyakarta" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d1918]/70 via-transparent to-[#1d1918]/10" />
              <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-[#fffaf2]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-[#7c3d24] backdrop-blur-sm">Jejak Pusaka</span>
              <div className="absolute bottom-4 left-5 text-white">
                <p className="font-serif text-3xl">Taman Sari</p>
                <p className="mt-1 text-xs text-white/80">Warisan yang menyimpan banyak cerita</p>
              </div>
            </div>
          </div>
          <blockquote className="font-serif text-2xl font-normal leading-snug text-[#1C1917] xl:text-3xl">
            &ldquo;Setiap sudut Yogyakarta menyimpan cerita pusaka, keramahan
            kampung wisata, dan ketenangan yang layak dinikmati tanpa
            tergesa.&rdquo;
          </blockquote>
          <div className="rounded-xl border border-white/80 bg-white/65 px-4 py-3 text-sm text-[#6B655E]">
            <p className="font-medium text-[#1C1917]">Portal Terpadu JogjaLoka</p>
            <p>Eksplorasi terverifikasi &amp; penyusunan rute perjalanan</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-[#E7E5E0] pt-6 text-xs text-[#6B655E]">
          <div>
            <p className="font-medium text-[#1C1917]">Cagar Budaya</p>
            <p>Informasi resmi</p>
          </div>
          <div>
            <p className="font-medium text-[#1C1917]">Desa Wisata</p>
            <p>Kearifan lokal</p>
          </div>
          <div>
            <p className="font-medium text-[#1C1917]">Peta Spasial</p>
            <p>Rute terarah</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
