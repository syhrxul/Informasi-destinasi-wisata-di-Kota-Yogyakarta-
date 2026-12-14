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
              className="font-medium text-primary hover:underline"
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
      <Reveal className="grain relative isolate hidden lg:flex flex-col justify-between overflow-hidden bg-ink p-10 text-[#FBF4E8] xl:p-14">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="orb -right-20 -top-20 h-80 w-80 bg-primary-glow/30" />
          <div className="orb -bottom-24 left-0 h-72 w-72 bg-kunyit/20" />
          <div className="batik-kawung absolute inset-0 text-[#F3C77A] opacity-[0.06]" />
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F3C77A]">
          <Compass className="h-4 w-4" strokeWidth={1.6} />
          <span>Kota Yogyakarta</span>
        </div>

        <div className="w-full max-w-xl space-y-6">
          <div className="group relative overflow-hidden rounded-[24px] border border-white/15 bg-[#1b130e] shadow-[0_24px_60px_rgba(0,0,0,.45)]">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img src="/images/taman-sari-yogyakarta.jpg" alt="Taman Sari, kawasan bersejarah di Yogyakarta" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#F3C77A] backdrop-blur-md">Jejak Pusaka</span>
              <div className="absolute bottom-4 left-5 text-white">
                <p className="font-serif text-3xl">Taman Sari</p>
                <p className="mt-1 text-xs text-white/80">Warisan yang menyimpan banyak cerita</p>
              </div>
            </div>
          </div>
          <blockquote className="font-serif text-2xl font-normal leading-snug text-[#FBF4E8] xl:text-3xl">
            &ldquo;Setiap sudut Yogyakarta menyimpan cerita pusaka, keramahan
            kampung wisata, dan ketenangan yang layak dinikmati tanpa
            tergesa.&rdquo;
          </blockquote>
          <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3.5 text-sm text-[#E9D8BF]/75 backdrop-blur-md">
            <p className="font-medium text-[#FBF4E8]">Portal Terpadu JogjaLoka</p>
            <p>Eksplorasi terverifikasi &amp; penyusunan rute perjalanan</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-white/12 pt-6 text-xs text-[#E9D8BF]/65">
          <div>
            <p className="font-medium text-[#FBF4E8]">Cagar Budaya</p>
            <p>Informasi resmi</p>
          </div>
          <div>
            <p className="font-medium text-[#FBF4E8]">Desa Wisata</p>
            <p>Kearifan lokal</p>
          </div>
          <div>
            <p className="font-medium text-[#FBF4E8]">Peta Spasial</p>
            <p>Rute terarah</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
