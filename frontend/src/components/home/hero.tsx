"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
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
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={sectionRef}
      className="grain relative isolate overflow-hidden bg-ink text-[#FBF4E8]"
    >
      {/* Cahaya & tekstur */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <motion.div
          className="orb left-[-10%] top-[-20%] h-[520px] w-[520px] bg-primary-glow/40"
          animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="orb bottom-[-25%] right-[-5%] h-[560px] w-[560px] bg-kunyit/25"
          animate={reduce ? undefined : { x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="batik-kawung absolute inset-0 text-[#F3C77A] opacity-[0.07]"
          style={{
            maskImage: "radial-gradient(ellipse at 30% 40%, black 10%, transparent 70%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-4 pb-24 pt-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-28 lg:pt-10">
        <motion.div style={reduce ? undefined : { y: contentY, opacity: contentOpacity }} className="lg:col-span-7">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] py-1.5 pl-2.5 pr-4 text-[12px] font-medium text-[#E9D8BF] backdrop-blur"
          >
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-kunyit text-kunyit" />
            Dinas Pariwisata Kota Yogyakarta
            <span className="h-3 w-px bg-white/20" />
            <span className="font-mono text-[11px] text-[#E9D8BF]/60">Hamemayu Hayuning Bawana</span>
          </motion.p>

          <SplitHeadline
            text="Jelajahi *Pusaka* dan Sudut *Tenang* Yogyakarta"
            className="font-serif text-[2.9rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[5.2rem]"
            delay={0.1}
          />

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#E9D8BF]/75 sm:text-lg"
          >
            Cagar budaya, desa wisata, hingga sudut alternatif yang jauh dari keramaian —
            terverifikasi, terkurasi, dan siap kamu rangkai jadi rute harian.
          </motion.p>

          <motion.form
            onSubmit={onSubmit}
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
            className="group/form mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-white/12 bg-white/[0.06] p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl transition-colors focus-within:border-primary-glow/60 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E9D8BF]/50"
                strokeWidth={1.6}
              />
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari Taman Sari, Kotagede, desa wisata..."
                className="h-11 border-0 bg-transparent pl-10 text-[15px] text-[#FBF4E8] placeholder:text-[#E9D8BF]/45 focus-visible:ring-0"
              />
            </div>
            <div className="sm:w-44">
              <Select value={kindFilter} onValueChange={setKindFilter}>
                <SelectTrigger className="h-11 border-0 bg-white/[0.08] text-[#FBF4E8] hover:bg-white/[0.12]">
                  <SelectValue placeholder="Semua Jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  <SelectItem value="attraction">Objek Wisata</SelectItem>
                  <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Magnetic strength={0.18} className="w-full sm:w-auto">
              <button
                type="submit"
                className="shine inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
              >
                Jelajahi
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </button>
            </Magnetic>
          </motion.form>

          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.95 }}
            className="mt-4 flex flex-wrap items-center gap-2 text-[13px]"
          >
            <span className="text-[#E9D8BF]/50">Populer:</span>
            {QUICK_CHIPS.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="rounded-full border border-white/10 px-3 py-1 text-[#E9D8BF]/80 transition-all hover:-translate-y-0.5 hover:border-primary-glow/60 hover:bg-primary-glow/10 hover:text-white"
              >
                {chip.label}
              </Link>
            ))}
          </motion.div>

          <motion.dl
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05, ease: EASE }}
            className="mt-12 grid max-w-lg grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-6"
          >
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
                <p className="mt-1 text-[12px] leading-snug text-[#E9D8BF]/55">{s.label}</p>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <div className="relative lg:col-span-5">
          <HeroCollage />
        </div>
      </div>

      <HeroMarquee />
    </section>
  );
}

function useLayer(sx: MotionValue<number>, sy: MotionValue<number>, depth: number) {
  return {
    x: useTransform(sx, (v) => v * depth),
    y: useTransform(sy, (v) => v * depth),
  };
}

function HeroCollage() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 });
  const sy = useSpring(my, { stiffness: 90, damping: 18 });

  const l1 = useLayer(sx, sy, 14);
  const l2 = useLayer(sx, sy, -26);
  const l3 = useLayer(sx, sy, 32);
  const l4 = useLayer(sx, sy, -12);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const [main, top, bottom] = [SHOWCASE[0], SHOWCASE[1], SHOWCASE[2]];

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative mx-auto h-[440px] w-full max-w-[520px] sm:h-[540px]"
    >
      {/* Foto utama */}
      <motion.div style={reduce ? undefined : l1} className="absolute inset-x-[8%] top-[10%] bottom-[14%]">
        <motion.div
          initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 28px)", scale: 1.08 }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 28px)", scale: 1 }}
          transition={{ duration: 1.3, delay: 0.25, ease: EASE }}
          className="group relative h-full overflow-hidden rounded-[28px] shadow-[0_40px_90px_-30px_rgba(0,0,0,.8)]"
        >
          <Link href={`/destinations/${main.slug}`} className="block h-full">
            <img
              src={main.image}
              alt={`Suasana ${main.name} Yogyakarta`}
              className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 pr-20">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3C77A]">
                {main.label} · {main.area}
              </p>
              <p className="font-serif text-4xl text-white">{main.name}</p>
              <p className="mt-2 max-w-[92%] text-[13px] leading-snug text-white/75">{main.tagline}</p>
            </div>
          </Link>
        </motion.div>
      </motion.div>

      {/* Foto kecil kanan atas */}
      <motion.div style={reduce ? undefined : l2} className="absolute right-0 top-1 w-[31%]">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -30, rotate: 14 }}
          animate={{ opacity: 1, y: 0, rotate: 5 }}
          transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
          className="group overflow-hidden rounded-2xl border-4 border-[#FBF4E8] bg-[#FBF4E8] shadow-[0_20px_50px_-15px_rgba(0,0,0,.7)]"
        >
          <Link href={`/destinations/${top.slug}`} className="relative block">
            <img src={top.image} alt={`${top.name} — ${top.label}`} className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 pb-2 pt-6 text-[11px] font-medium text-white">
              {top.name}
            </span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Foto kecil kiri atas */}
      <motion.div style={reduce ? undefined : l3} className="absolute left-0 top-0 w-[27%]">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -24, rotate: -14 }}
          animate={{ opacity: 1, y: 0, rotate: -5 }}
          transition={{ duration: 1.1, delay: 0.85, ease: EASE }}
          className="group overflow-hidden rounded-2xl border-4 border-[#FBF4E8] bg-[#FBF4E8] shadow-[0_20px_50px_-15px_rgba(0,0,0,.7)]"
        >
          <Link href={`/destinations/${bottom.slug}`} className="relative block">
            <img src={bottom.image} alt={`${bottom.name} — ${bottom.label}`} className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 pb-1.5 pt-5 text-[11px] font-medium text-white">
              {bottom.name}
            </span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Chip rute melayang (bawah kiri, tidak menimpa teks foto utama) */}
      <motion.div style={reduce ? undefined : l4} className="absolute bottom-0 left-0 sm:-left-4">
        <motion.div
          initial={reduce ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0, y: reduce ? 0 : [0, -6, 0] }}
          transition={{
            opacity: { delay: 1.2, duration: 0.6 },
            x: { delay: 1.2, duration: 0.6 },
            y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.8 },
          }}
          className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1d1510]/85 p-3 pr-4 text-[#FBF4E8] shadow-xl backdrop-blur-xl"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <MapPin className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span>
            <span className="block text-[13px] font-semibold">Rute Pusaka Kraton</span>
            <span className="flex items-center gap-1 text-[11px] text-[#E9D8BF]/65">
              <Clock3 className="h-3 w-3" strokeWidth={1.8} /> 3 destinasi · 4 jam 30 mnt
            </span>
          </span>
        </motion.div>
      </motion.div>

      {/* Lencana berputar */}
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.35, duration: 0.7, ease: EASE }}
        className="absolute bottom-0 right-1 h-28 w-28 sm:h-32 sm:w-32"
      >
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
      </motion.div>
    </div>
  );
}

function HeroMarquee() {
  const items = [...SHOWCASE, ...SHOWCASE];
  return (
    <div className="marquee-pause relative border-y border-white/10 bg-white/[0.03] py-4 backdrop-blur">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
      <div className="overflow-hidden">
        <div className="marquee" style={{ ["--marquee-speed" as string]: "45s" }}>
          {items.map((item, i) => (
            <Link
              key={`${item.slug}-${i}`}
              href={`/destinations/${item.slug}`}
              className="group flex shrink-0 items-center gap-5 px-6"
            >
              <span className="font-serif text-2xl italic text-[#E9D8BF]/55 transition-colors group-hover:text-[#F3C77A]">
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
