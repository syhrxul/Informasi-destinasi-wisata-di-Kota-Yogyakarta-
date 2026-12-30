"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Clock3, MapPin, Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CountUp, Magnetic, SplitHeadline } from "@/components/ui/motion-kit";
import { JogjaHeroBackdrop } from "@/components/ui/batik-ornaments";
import { SHOWCASE } from "@/lib/showcase";

const EASE = [0.22, 1, 0.36, 1] as const;

const QUICK_CHIPS = [
  { label: "Taman Sari", href: "/destinations?q=Taman%20Sari" },
  { label: "Kotagede", href: "/destinations?q=Kotagede" },
  { label: "Museum", href: "/destinations?category=museum" },
  { label: "Desa Wisata", href: "/destinations?kind=tourism_village" },
];

export function HomeHero({
  searchText,
  setSearchText,
  kindFilter,
  setKindFilter,
  onSubmit,
  destinationCount,
  categoryCount,
}: {
  searchText: string;
  setSearchText: (v: string) => void;
  kindFilter: string;
  setKindFilter: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  destinationCount: number;
  categoryCount: number;
}) {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden bg-ink text-[#FBF4E8]">
      {/* Cahaya ringan, bayangan Wayang Kulit & siluet Tugu Jogja asli */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="orb left-[-10%] top-[-20%] h-[520px] w-[520px] bg-primary-glow/35" />
        <div className="orb bottom-[-25%] right-[-5%] h-[560px] w-[560px] bg-kunyit/25" />
        <JogjaHeroBackdrop />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
      </div>

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-24 lg:pt-8">
        <div className="lg:col-span-7">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[#E9D8BF]"
          >
            <span className="h-[1.5px] w-9 bg-[#F3C77A]" aria-hidden />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FBF4E8]/90">
              Dinas Pariwisata Kota Yogyakarta
            </span>
            <span className="text-[#F3C77A]/70" aria-hidden>&middot;</span>
            <span className="font-serif text-[14px] italic tracking-wide text-[#F3C77A]">
              Hamemayu Hayuning Bawana
            </span>
          </motion.div>

          <SplitHeadline
            text="Jelajahi *Pusaka* dan Sudut *Tenang* Yogyakarta"
            className="font-serif text-[2.9rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[5rem]"
            delay={0.05}
          />

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.35, ease: EASE }}
            className="mt-5 max-w-xl text-base leading-relaxed text-[#E9D8BF]/80 sm:text-lg"
          >
            Cagar budaya, desa wisata, hingga sudut alternatif yang jauh dari keramaian —
            terverifikasi, terkurasi, dan siap kamu rangkai jadi rute harian.
          </motion.p>

          <motion.form
            onSubmit={onSubmit}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.45, ease: EASE }}
            className="group/form mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-white/14 bg-white/[0.08] p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,.55)] transition-colors focus-within:border-primary-glow/60 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E9D8BF]/55"
                strokeWidth={1.6}
              />
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari Taman Sari, Kotagede, desa wisata..."
                className="h-11 border-0 bg-transparent pl-10 text-[15px] text-[#FBF4E8] placeholder:text-[#E9D8BF]/50 focus-visible:ring-0"
              />
            </div>
            <div className="sm:w-44">
              <Select value={kindFilter} onValueChange={setKindFilter}>
                <SelectTrigger className="h-11 border-0 bg-white/[0.09] text-[#FBF4E8] hover:bg-white/[0.14]">
                  <SelectValue placeholder="Semua Jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  <SelectItem value="attraction">Objek Wisata</SelectItem>
                  <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Magnetic className="w-full sm:w-auto">
              <button
                type="submit"
                className="shine inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
              >
                Jelajahi
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </button>
            </Magnetic>
          </motion.form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
            <span className="text-[#E9D8BF]/55">Populer:</span>
            {QUICK_CHIPS.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="rounded-full border border-white/12 px-3 py-1 text-[#E9D8BF]/85 transition-colors hover:border-primary-glow/60 hover:bg-primary-glow/15 hover:text-white"
              >
                {chip.label}
              </Link>
            ))}
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-5">
            {[
              { value: destinationCount, suffix: "+", label: "Destinasi terverifikasi" },
              { value: categoryCount, suffix: "", label: "Kategori minat" },
              { value: 14, suffix: "", label: "Kemantren di kota" },
            ].map((s, i) => (
              <div key={s.label} className={i === 0 ? "pr-4" : "px-4"}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-serif text-3xl text-[#FBF4E8] sm:text-4xl">
                  <CountUp to={s.value} suffix={s.suffix} />
                </dd>
                <p className="mt-1 text-[12px] leading-snug text-[#E9D8BF]/60">{s.label}</p>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:col-span-5">
          <HeroCollage />
        </div>
      </div>

      <HeroMarquee />
    </section>
  );
}

function HeroCollage() {
  const reduce = useReducedMotion();
  const [main, top, bottom] = [SHOWCASE[0], SHOWCASE[1], SHOWCASE[2]];

  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[520px] sm:h-[520px]">
      {/* Foto utama */}
      <div className="absolute inset-x-[8%] top-[10%] bottom-[14%]">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          className="group relative h-full overflow-hidden rounded-[28px] shadow-[0_32px_70px_-25px_rgba(0,0,0,.75)]"
        >
          <Link href={`/destinations/${main.slug}`} className="block h-full">
            <img
              src={main.image}
              alt={`Suasana ${main.name} Yogyakarta`}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 pr-20">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3C77A]">
                {main.label} · {main.area}
              </p>
              <p className="font-serif text-4xl text-white">{main.name}</p>
              <p className="mt-2 max-w-[92%] text-[13px] leading-snug text-white/80">{main.tagline}</p>
            </div>
          </Link>
        </motion.div>
      </div>

      {/* Foto kecil kanan atas */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -14, rotate: 5 }}
        animate={{ opacity: 1, y: 0, rotate: 5 }}
        transition={{ duration: 0.65, delay: 0.35, ease: EASE }}
        className="group absolute right-0 top-1 w-[31%] overflow-hidden rounded-2xl border-4 border-[#FBF4E8] bg-[#FBF4E8] shadow-[0_18px_40px_-15px_rgba(0,0,0,.65)]"
      >
        <Link href={`/destinations/${top.slug}`} className="relative block">
          <img
            src={top.image}
            alt={`${top.name} — ${top.label}`}
            className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 pb-2 pt-6 text-[11px] font-medium text-white">
            {top.name}
          </span>
        </Link>
      </motion.div>

      {/* Foto kecil kiri atas */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -14, rotate: -5 }}
        animate={{ opacity: 1, y: 0, rotate: -5 }}
        transition={{ duration: 0.65, delay: 0.45, ease: EASE }}
        className="group absolute left-0 top-0 w-[27%] overflow-hidden rounded-2xl border-4 border-[#FBF4E8] bg-[#FBF4E8] shadow-[0_18px_40px_-15px_rgba(0,0,0,.65)]"
      >
        <Link href={`/destinations/${bottom.slug}`} className="relative block">
          <img
            src={bottom.image}
            alt={`${bottom.name} — ${bottom.label}`}
            className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 pb-1.5 pt-5 text-[11px] font-medium text-white">
            {bottom.name}
          </span>
        </Link>
      </motion.div>

      {/* Chip rute melayang (bawah kiri) */}
      <div className="absolute bottom-0 left-0 sm:-left-4">
        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1d1510]/92 p-3 pr-4 text-[#FBF4E8] shadow-xl">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <MapPin className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span>
            <span className="block text-[13px] font-semibold">Rute Pusaka Kraton</span>
            <span className="flex items-center gap-1 text-[11px] text-[#E9D8BF]/70">
              <Clock3 className="h-3 w-3" strokeWidth={1.8} /> 3 destinasi · 4 jam 30 mnt
            </span>
          </span>
        </div>
      </div>

      {/* Lencana berputar */}
      <div className="absolute bottom-0 right-1 h-28 w-28 sm:h-30 sm:w-30">
        <svg viewBox="0 0 120 120" className="spin-slow h-full w-full">
          <defs>
            <path id="badge-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
          </defs>
          <circle cx="60" cy="60" r="58" className="fill-primary" />
          <text className="fill-[#FBF4E8] font-mono text-[10.5px] uppercase tracking-[0.32em]">
            <textPath href="#badge-circle">Istimewa · Jogja · Sejak 1755 ·</textPath>
          </text>
        </svg>
        <Sparkles
          className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-[#F3C77A]"
          strokeWidth={1.4}
        />
      </div>
    </div>
  );
}

function HeroMarquee() {
  const items = [...SHOWCASE, ...SHOWCASE];
  return (
    <div className="marquee-pause relative border-y border-white/10 bg-white/[0.03] py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
      <div className="overflow-hidden">
        <div className="marquee" style={{ ["--marquee-speed" as string]: "48s" }}>
          {items.map((item, i) => (
            <Link
              key={`${item.slug}-${i}`}
              href={`/destinations/${item.slug}`}
              className="group flex shrink-0 items-center gap-5 px-6"
            >
              <span className="font-serif text-2xl italic text-[#E9D8BF]/60 transition-colors group-hover:text-[#F3C77A]">
                {item.name}
              </span>
              <KawungMark />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function KawungMark({ className = "h-4 w-4 text-primary-glow" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <g fill="currentColor">
        <ellipse cx="10" cy="5" rx="2.6" ry="4.4" />
        <ellipse cx="10" cy="15" rx="2.6" ry="4.4" />
        <ellipse cx="5" cy="10" rx="4.4" ry="2.6" />
        <ellipse cx="15" cy="10" rx="4.4" ry="2.6" />
      </g>
    </svg>
  );
}
