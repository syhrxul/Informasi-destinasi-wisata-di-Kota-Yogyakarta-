"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import {
  BatikBandTexture,
  WayangFigure,
} from "@/components/ui/wayang-accent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/components/auth-provider";
import { api, getDefaultRouteForRole } from "@/lib/api";

const HIGHLIGHTS = [
  {
    image: "/images/taman-sari-yogyakarta.jpg",
    title: "Taman Sari Yogyakarta",
    subtitle: "Istana air Kesultanan Yogyakarta abad ke-18, Kemantren Kraton.",
  },
  {
    image: "/images/keraton-yogyakarta.jpg",
    title: "Keraton Ngayogyakarta",
    subtitle: "Pusat kebudayaan, tradisi, dan arsitektur Sumbu Filosofis.",
  },
  {
    image: "/images/kampung-pusaka-kotagede.jpg",
    title: "Kampung Pusaka Kotagede",
    subtitle: "Lorong batu kuno bekas ibu kota Mataram Islam dan sentra perak.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const slide = HIGHLIGHTS[activeSlide];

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
    <div className="grid min-h-dvh bg-[#FAF8F4] lg:h-dvh lg:overflow-hidden lg:grid-cols-12">
      {/* Kolom Kiri: Form Autentikasi Timbul */}
      <div className="relative flex flex-col justify-between overflow-hidden px-5 py-6 pb-8 sm:px-10 lg:col-span-6 lg:h-dvh lg:px-14 lg:py-5 xl:px-16">
        <BatikBandTexture pattern="truntum" tone="ivory" />
        <WayangFigure
          figure="gunungan"
          tone="paper"
          className="-left-10 top-12 h-[310px] w-[240px]"
        />
        <div
          aria-hidden="true"
          className="batik-kawung pointer-events-none absolute -bottom-16 -right-12 h-64 w-64 rotate-12 text-[#9A3412] opacity-[0.07]"
        />

        <header className="relative z-10 flex items-center justify-between gap-3">
          <Logo size="md" />
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#CFC7B9] bg-white px-4 text-xs font-bold text-[#181614] shadow-xs transition-colors hover:border-[#9A3412] hover:text-[#9A3412]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Beranda</span>
          </Link>
        </header>

        <main id="main-content" className="relative z-10 mx-auto my-4 w-full max-w-[440px] lg:my-auto">
          <div className="panel-elevated rounded-2xl p-6 sm:p-8">
            {/* Switcher Blok Solid */}
            <div
              className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F2EEE6] p-1.5"
              role="tablist"
              aria-label="Mode autentikasi"
            >
              <span
                role="tab"
                aria-selected="true"
                className="flex h-9 items-center justify-center rounded-lg bg-[#9A3412] text-xs font-bold text-[#FAF8F4] shadow-sm"
              >
                Masuk
              </span>
              <Link
                href="/register"
                role="tab"
                aria-selected="false"
                className="flex h-9 items-center justify-center rounded-lg text-xs font-bold text-[#181614] transition-colors hover:bg-white"
              >
                Daftar Akun
              </Link>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-serif text-[1.85rem] font-normal leading-tight text-[#181614]">
                Selamat datang kembali
              </h1>
              <p className="text-sm leading-relaxed text-[#3F3A34]">
                Masuk untuk menyimpan rencana perjalanan atau mengelola data
                destinasi wisata Kota Yogyakarta.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-bold text-[#181614]">
                  Alamat Email
                </Label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C564E]"
                    strokeWidth={1.8}
                  />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    className="h-11 rounded-xl border-[#CFC7B9] bg-[#FAF8F4] pl-10 text-sm font-medium text-[#181614] focus-visible:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-bold text-[#181614]">
                    Kata Sandi
                  </Label>
                  <span className="text-xs font-medium text-[#5C564E]">
                    Min. 8 karakter
                  </span>
                </div>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C564E]"
                    strokeWidth={1.8}
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    className="h-11 rounded-xl border-[#CFC7B9] bg-[#FAF8F4] pl-10 pr-11 text-sm font-medium text-[#181614] focus-visible:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#3F3A34] hover:bg-[#F2EEE6] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.8} />
                    )}
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#3F3A34] cursor-pointer select-none">
                <Checkbox
                  checked={rememberMe}
                  onCheckedChange={(v) => setRememberMe(Boolean(v))}
                />
                <span>Tetap masuk di perangkat ini</span>
              </label>

              <Button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-xl bg-[#9A3412] text-sm font-bold text-[#FAF8F4] shadow-[0_10px_24px_-8px_rgba(154,52,18,0.5)] hover:bg-[#7C2D12]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memverifikasi akun...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke SapaJogja</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#E6E0D6] bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-medium text-[#3F3A34]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#2F5D3A]" strokeWidth={2} />
              <span>
                Akses terpadu untuk <strong className="text-[#181614]">Wisatawan</strong> &amp;{" "}
                <strong className="text-[#181614]">Pengelola Destinasi</strong>.
              </span>
            </div>
          </div>
        </main>

        <footer className="relative z-10 flex items-center justify-between text-xs font-medium text-[#3F3A34]">
          <span>Dinas Pariwisata Kota Yogyakarta</span>
          <span>SapaJogja</span>
        </footer>
      </div>

      {/* Kolom Kanan: Foto Penuh Yogyakarta */}
      <aside className="relative hidden overflow-hidden bg-[#181614] lg:col-span-6 lg:block lg:h-dvh">
        <img
          src={slide.image}
          alt={slide.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(20,16,13,0.28) 0%, rgba(20,16,13,0.18) 45%, rgba(20,16,13,0.88) 100%)",
          }}
        />
        <div className="relative z-10 flex h-full flex-col justify-end p-12 text-[#FAF8F4]">
          <blockquote className="max-w-lg font-serif text-3xl font-normal leading-snug text-white">
            &ldquo;Setiap sudut Yogyakarta menyimpan cerita pusaka, keramahan
            kampung wisata, dan ketenangan yang layak dinikmati tanpa tergesa.&rdquo;
          </blockquote>
          <div className="mt-8 flex items-end justify-between border-t border-white/20 pt-5">
            <div>
              <p className="text-base font-bold text-white">{slide.title}</p>
              <p className="mt-0.5 text-xs text-[#FAF8F4]/80">{slide.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              {HIGHLIGHTS.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Tampilkan ${item.title}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeSlide
                      ? "w-8 bg-[#F2CB7F]"
                      : "w-2.5 bg-white/35 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
