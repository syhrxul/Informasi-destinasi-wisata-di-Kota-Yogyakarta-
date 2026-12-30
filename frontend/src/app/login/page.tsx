"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { BatikJogjaBackdrop } from "@/components/ui/batik-ornaments";
import { PaletteSwitcher } from "@/components/palette-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/components/auth-provider";
import { api, getDefaultRouteForRole } from "@/lib/api";

const EASE = [0.22, 1, 0.36, 1] as const;

const HIGHLIGHTS = [
  {
    image: "/images/taman-sari-yogyakarta.jpg",
    badge: "Jejak Pusaka",
    title: "Taman Sari",
    subtitle: "Istana air Kesultanan Yogyakarta abad ke-18",
    area: "Kraton",
  },
  {
    image: "/images/keraton-yogyakarta.jpg",
    badge: "Cagar Budaya",
    title: "Keraton Yogyakarta",
    subtitle: "Pusat kebudayaan, tradisi, dan arsitektur Jawa",
    area: "Kraton",
  },
  {
    image: "/images/kampung-pusaka-kotagede.jpg",
    badge: "Desa Wisata",
    title: "Kotagede",
    subtitle: "Gapura batu kuno & sentra kerajinan perak",
    area: "Kotagede",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const reduce = useReducedMotion();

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
    <div className="grid min-h-dvh bg-[#FAF9F6] lg:h-dvh lg:overflow-hidden lg:grid-cols-12">
      {/* Left: Structured Editorial Auth Workspace */}
      <div className="relative flex flex-col justify-between px-5 py-4 sm:px-10 lg:col-span-6 lg:h-dvh lg:overflow-hidden lg:px-12 lg:py-5 xl:px-16">
        <BatikJogjaBackdrop />

        {/* Top navigation bar */}
        <header className="relative z-40 flex items-center justify-between gap-3">
          <Logo size="md" />
          <div className="flex items-center gap-2">
            <PaletteSwitcher />
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-3.5 text-xs font-medium text-[#57524C] transition-colors hover:border-primary/40 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Beranda</span>
            </Link>
          </div>
        </header>

        {/* Center Auth Card */}
        <motion.main
          id="main-content"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="relative z-10 mx-auto my-3 w-full max-w-[430px] lg:my-auto"
        >
          <div className="overflow-hidden rounded-[24px] border border-[#E7E5E0] bg-white/95 shadow-[0_24px_60px_-30px_rgba(28,25,23,0.16)] backdrop-blur-sm">
            {/* Accent top bar */}
            <div className="h-1 w-full bg-gradient-to-r from-kunyit via-primary-glow to-primary" />

            <div className="p-5 sm:p-6">
              {/* Segmented Auth Mode Switcher */}
              <div
                className="mb-4 grid grid-cols-2 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-1"
                role="tablist"
                aria-label="Mode autentikasi"
              >
                <span
                  role="tab"
                  aria-selected="true"
                  className="flex h-8 items-center justify-center rounded-lg bg-white text-xs font-semibold text-[#1C1917] shadow-sm ring-1 ring-black/5"
                >
                  Masuk
                </span>
                <Link
                  href="/register"
                  role="tab"
                  aria-selected="false"
                  className="flex h-8 items-center justify-center rounded-lg text-xs font-medium text-[#6B655E] transition-colors hover:text-[#1C1917]"
                >
                  Daftar Akun
                </Link>
              </div>

              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                  <Sparkles className="h-3 w-3" strokeWidth={2} />
                  Portal Resmi SapaJogja
                </p>
                <h1 className="font-serif text-[1.7rem] leading-tight font-medium tracking-tight text-[#1C1917]">
                  Selamat datang kembali
                </h1>
                <p className="text-[13px] leading-relaxed text-[#6B655E]">
                  Masuk untuk menyusun rencana perjalanan atau mengelola data
                  destinasi wisata Kota Yogyakarta.
                </p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="mt-3 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] px-3.5 py-2 text-xs text-[#B91C1C]"
                >
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="email" className="text-xs font-semibold text-[#44403C]">
                    Alamat Email
                  </Label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948B]"
                      strokeWidth={1.7}
                    />
                    <Input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      autoComplete="email"
                      className="h-10 rounded-xl border-[#E7E5E0] bg-[#FAF9F6]/60 pl-10 text-sm transition-colors focus-visible:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-xs font-semibold text-[#44403C]">
                      Kata Sandi
                    </Label>
                    <span className="text-[11px] text-[#9C948B]">
                      Min. 8 karakter
                    </span>
                  </div>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C948B]"
                      strokeWidth={1.7}
                    />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      autoComplete="current-password"
                      className="h-10 rounded-xl border-[#E7E5E0] bg-[#FAF9F6]/60 pl-10 pr-11 text-sm transition-colors focus-visible:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#78716C] transition-colors hover:bg-[#F2EFE9] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.7} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.7} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex items-center gap-2 text-xs text-[#6B655E] cursor-pointer select-none">
                    <Checkbox
                      checked={rememberMe}
                      onCheckedChange={(v) => setRememberMe(Boolean(v))}
                    />
                    <span>Tetap masuk di perangkat ini</span>
                  </label>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="shine mt-1 h-10 w-full rounded-xl text-sm font-semibold shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--primary)_70%,transparent)]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                      <span>Memverifikasi akun...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk ke Portal</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.8} />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#E7E5E0]/80 bg-[#FAF9F6] px-3 py-2 text-[11.5px] text-[#6B655E]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" strokeWidth={1.8} />
                <span>
                  Akses terintegrasi untuk <strong className="font-medium text-[#1C1917]">Wisatawan</strong> &amp;{" "}
                  <strong className="font-medium text-[#1C1917]">Pengelola Dinas Pariwisata</strong>.
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-[#6B655E]">
            Belum punya akun wisatawan?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Daftar gratis di sini
            </Link>
          </p>
        </motion.main>

        {/* Bottom Footer */}
        <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
          <span>Dinas Pariwisata Kota Yogyakarta</span>
          <span className="font-mono text-[11px] text-[#9C948B]">Portal Resmi SapaJogja</span>
        </footer>
      </div>

      {/* Right: Dark Editorial Showcase Panel */}
      <aside className="grain relative isolate hidden lg:col-span-6 lg:flex lg:h-dvh flex-col justify-between overflow-hidden bg-ink px-10 py-6 text-[#FBF4E8] xl:px-14 xl:py-8">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <img
            src="/images/gunungan-shadow-bg.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center grayscale sepia-[0.25] contrast-110 opacity-[0.16]"
          />
          <div className="orb -right-20 -top-20 h-96 w-96 bg-primary-glow/25" />
          <div className="orb -bottom-24 left-0 h-80 w-80 bg-kunyit/15" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(20,14,10,0.72) 0%, rgba(20,14,10,0.58) 50%, rgba(20,14,10,0.88) 100%)",
            }}
          />
        </div>

        {/* Top Eyebrow + Slide Switcher */}
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F3C77A]">
            <Compass className="h-4 w-4" strokeWidth={1.6} />
            <span>Kota Yogyakarta</span>
          </div>
          <div className="flex items-center gap-1.5" role="group" aria-label="Pilih sorotan destinasi">
            {HIGHLIGHTS.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Tampilkan ${item.title}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeSlide
                    ? "w-7 bg-[#F3C77A]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Center Showcase Card + Quote */}
        <div className="my-auto w-full max-w-xl space-y-5 py-3">
          <motion.div
            key={slide.title}
            initial={reduce ? false : { opacity: 0.4, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="group relative overflow-hidden rounded-[24px] border border-white/15 bg-[#1b130e] shadow-[0_30px_70px_-20px_rgba(0,0,0,.65)]"
          >
            <div className="relative aspect-[16/9] max-h-[380px] w-full overflow-hidden">
              <img
                src={slide.image}
                alt={`${slide.title} — ${slide.subtitle}`}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
              <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#F3C77A] backdrop-blur-md">
                  {slide.badge}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[11px] text-white/85 backdrop-blur-md">
                  <MapPin className="h-3 w-3 text-[#F3C77A]" strokeWidth={1.8} />
                  {slide.area}
                </span>
              </div>
              <div className="absolute inset-x-5 bottom-5 text-white">
                <p className="font-serif text-3xl leading-tight">{slide.title}</p>
                <p className="mt-1 text-xs text-white/80">{slide.subtitle}</p>
              </div>
            </div>
          </motion.div>

          <blockquote className="font-serif text-2xl font-normal leading-snug text-[#FBF4E8] xl:text-[1.7rem]">
            &ldquo;Setiap sudut Yogyakarta menyimpan cerita pusaka, keramahan
            kampung wisata, dan ketenangan yang layak dinikmati tanpa
            tergesa.&rdquo;
          </blockquote>
        </div>

        {/* Bottom Trust Strip */}
        <div className="grid grid-cols-3 gap-4 border-t border-white/12 pt-5 text-xs text-[#E9D8BF]/65">
          <div>
            <p className="font-serif text-lg font-medium text-[#FBF4E8]">12+</p>
            <p className="mt-0.5 text-[#E9D8BF]/70">Destinasi terverifikasi</p>
          </div>
          <div>
            <p className="font-serif text-lg font-medium text-[#FBF4E8]">Desa Wisata</p>
            <p className="mt-0.5 text-[#E9D8BF]/70">Interaksi budaya lokal</p>
          </div>
          <div>
            <p className="font-serif text-lg font-medium text-[#FBF4E8]">Peta Spasial</p>
            <p className="mt-0.5 text-[#E9D8BF]/70">Rute &amp; estimasi biaya</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
