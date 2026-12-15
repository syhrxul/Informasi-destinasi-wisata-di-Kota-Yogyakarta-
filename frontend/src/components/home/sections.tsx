"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Home,
  Landmark,
  Library,
  Route,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  Magnetic,
  SectionHeading,
  Stagger,
  StaggerItem,
  TiltCard,
} from "@/components/ui/motion-kit";
import { KawungMark } from "@/components/home/hero";
import { PALETTE_ORDER, SHOWCASE, TONES } from "@/lib/showcase";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "cagar-budaya": Landmark,
  "desa-wisata": Home,
  museum: Library,
  "kuliner-heritage": UtensilsCrossed,
};

const CATEGORY_IMAGES: Record<string, string> = {
  "cagar-budaya": "/images/taman-sari-yogyakarta.jpg",
  "desa-wisata": "/images/kampung-pusaka-kotagede.jpg",
  museum: "/images/museum-benteng-vredeburg.jpg",
  "kuliner-heritage": "/images/pasar-beringharjo.jpg",
};

const SPAN_CLASS: Record<number, string> = {
  1: "",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
};

/* -------------------------------------------------------------------------- */
/*  Kategori — bento berwarna dengan palet batik                               */
/* -------------------------------------------------------------------------- */

export function CategoryBento({
  categories,
  counts,
}: {
  categories: { name: string; slug: string }[];
  counts: Record<string, number>;
}) {
  const n = categories.length;
  const cellsUsed = 4 + Math.max(0, n - 1);
  const remainder = cellsUsed % 4;
  const lastSpan = remainder === 0 ? 1 : 4 - remainder + 1;

  return (
    <section className="relative overflow-hidden py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="04"
          eyebrow="Telusuri Berdasarkan Minat"
          title={
            <>
              Pilih ritme perjalananmu,{" "}
              <span className="italic text-primary">bukan sekadar daftar.</span>
            </>
          }
          description="Setiap kategori punya warna batiknya sendiri — sogan, nila, gadung, kunyit — supaya mata langsung tahu ke mana kaki melangkah."
        />

        <Stagger className="grid auto-rows-[180px] grid-cols-2 gap-4 lg:grid-cols-4" gap={0.07}>
          {categories.map((cat, i) => {
            const Icon = CATEGORY_ICONS[cat.slug] ?? Compass;
            const isHero = i === 0;
            const isLast = i === n - 1 && n > 1;
            const tone = TONES[PALETTE_ORDER[i % PALETTE_ORDER.length]];
            const image = CATEGORY_IMAGES[cat.slug] ?? SHOWCASE[0].image;
            const count = counts[cat.slug];

            return (
              <StaggerItem
                key={cat.slug}
                className={cn(
                  isHero && "col-span-2 row-span-2",
                  !isHero && isLast && (n - 1) % 2 === 1 && "col-span-2 lg:col-span-1",
                  !isHero && isLast && SPAN_CLASS[lastSpan]
                )}
              >
                <TiltCard max={isHero ? 4 : 8} className="h-full rounded-[24px]">
                  <Link
                    href={`/destinations?category=${encodeURIComponent(cat.slug)}`}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-6"
                    style={{ background: isHero ? tone.ink : tone.solid, color: "#FBF4E8" }}
                  >
                    {isHero && (
                      <>
                        <img
                          src={image}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-[1.4s] ease-out group-hover:scale-110"
                        />
                        <div
                          className="absolute inset-0"
                          style={{ background: `linear-gradient(160deg, ${tone.solid}cc 0%, ${tone.ink}f0 75%)` }}
                        />
                      </>
                    )}
                    <div
                      className="batik-kawung pointer-events-none absolute -right-10 -top-10 h-56 w-56 rotate-12 opacity-[0.16] transition-transform duration-700 group-hover:rotate-45 group-hover:scale-125"
                      style={{ color: tone.glow }}
                    />

                    <div className="relative flex items-start justify-between">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl backdrop-blur transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                        style={{ background: "rgba(255,255,255,.14)" }}
                      >
                        <Icon className="h-6 w-6" strokeWidth={1.5} />
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-white group-hover:text-[#1C1917]">
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                    </div>

                    <div className="relative">
                      {typeof count === "number" && count > 0 && (
                        <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
                          {count} destinasi
                        </p>
                      )}
                      <h3
                        className={cn(
                          "font-serif leading-[1.05] tracking-tight",
                          isHero ? "text-4xl sm:text-5xl" : "text-2xl"
                        )}
                      >
                        {cat.name}
                      </h3>
                      {isHero && (
                        <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-white/70">
                          Mulai dari jantung kebudayaan Jawa — situs bersejarah yang dirawat turun-temurun.
                        </p>
                      )}
                    </div>
                  </Link>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Kutipan yang "menyala" kata demi kata saat di-scroll                       */
/* -------------------------------------------------------------------------- */

export function ScrollQuote() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const text =
    "Yogyakarta bukan cuma Malioboro. Ada lorong Kotagede, kampung perajin, dan museum sunyi yang menunggu untuk diceritakan ulang.";
  const words = text.split(" ");

  return (
    <section className="relative overflow-hidden bg-[#FAF9F6] py-28">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 opacity-[0.06]">
        <KawungMark className="h-full w-full text-primary" />
      </div>
      <div ref={ref} className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.24em] text-primary">02 — Manifesto</p>
        <p className="font-serif text-3xl font-medium leading-[1.2] tracking-[-0.02em] sm:text-5xl">
          {words.map((w, i) => (
            <Word
              key={i}
              progress={scrollYProgress}
              range={[i / words.length, (i + 1) / words.length]}
              disabled={Boolean(reduce)}
              accent={["Kotagede,", "perajin,", "sunyi"].includes(w)}
            >
              {w}
            </Word>
          ))}
        </p>
      </div>
    </section>
  );
}

function Word({
  children,
  progress,
  range,
  disabled,
  accent,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  disabled: boolean;
  accent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [8, 0]);
  return (
    <motion.span
      style={disabled ? undefined : { opacity, y }}
      className={cn("inline-block", accent ? "italic text-primary" : "text-[#1C1917]")}
    >
      {children}&nbsp;
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/*  CTA Itinerary — rute yang menggambar dirinya sendiri                       */
/* -------------------------------------------------------------------------- */

const ROUTE_STOPS = [
  { name: "Taman Sari", time: "09.00", x: 70, y: 250, slug: "taman-sari-yogyakarta" },
  { name: "Pasar Beringharjo", time: "11.30", x: 250, y: 90, slug: "pasar-beringharjo" },
  { name: "Benteng Vredeburg", time: "13.30", x: 420, y: 210, slug: "museum-benteng-vredeburg" },
];

export function ItineraryCta() {
  const reduce = useReducedMotion();
  return (
    <section className="px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <div className="grain relative isolate mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-ink px-6 py-16 text-[#FBF4E8] sm:px-12 lg:px-16 lg:py-20">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="orb -left-24 top-0 h-80 w-80 bg-primary-glow/35" />
          <div className="orb -bottom-24 right-10 h-96 w-96 bg-nila/50" />
          <div className="batik-kawung absolute inset-0 text-[#F3C77A] opacity-[0.05]" />
        </div>

        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              index="06"
              eyebrow="Itinerary Planner"
              dark
              title={
                <>
                  Susun rute harian{" "}
                  <span className="text-gilded italic">tanpa repot.</span>
                </>
              }
              description="Pilih destinasi favorit, atur urutannya, dan biarkan JogjaLoka menghitung estimasi durasi serta total biaya tiket secara otomatis."
            />

            <Stagger className="mb-10 grid gap-3 sm:grid-cols-3" gap={0.1}>
              {[
                { icon: Sparkles, title: "Pilih", text: "Simpan destinasi dari katalog" },
                { icon: Route, title: "Urutkan", text: "Atur urutan & lihat rute di peta" },
                { icon: Wallet, title: "Hitung", text: "Durasi & biaya tiket otomatis" },
              ].map((s, i) => (
                <StaggerItem key={s.title}>
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur transition-colors hover:border-primary-glow/50 hover:bg-white/[0.07]">
                    <div className="mb-3 flex items-center justify-between">
                      <s.icon className="h-5 w-5 text-[#F3C77A]" strokeWidth={1.6} />
                      <span className="font-mono text-[10px] text-white/35">0{i + 1}</span>
                    </div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-white/55">{s.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <div className="flex flex-wrap gap-3">
              <Magnetic>
                <Link
                  href="/itineraries"
                  className="shine inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Mulai Susun Itinerary
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  href="/recommendations"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-7 font-semibold text-[#FBF4E8] transition-colors hover:border-white/50 hover:bg-white/5"
                >
                  <Sparkles className="h-4 w-4 text-[#F3C77A]" strokeWidth={1.8} />
                  Coba Rekomendasi
                </Link>
              </Magnetic>
            </div>
          </div>

          {/* Kartu peta rute animasi */}
          <TiltCard max={5} className="rounded-[28px]">
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#1b130e] p-5 shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)]">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Rencana · Sabtu</p>
                  <p className="font-serif text-2xl">Rute Pusaka Kraton</p>
                </div>
                <span className="rounded-full bg-primary/90 px-3 py-1 text-[12px] font-semibold text-white">
                  3 destinasi
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-[#241a13]">
                <svg viewBox="0 0 500 320" className="h-auto w-full">
                  <defs>
                    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
                      <path d="M28 0H0V28" fill="none" stroke="rgba(255,255,255,.05)" />
                    </pattern>
                  </defs>
                  <rect width="500" height="320" fill="url(#grid)" />
                  {/* jalan & sungai dekoratif */}
                  <path d="M0 160 C120 140 200 190 320 150 S460 120 500 140" stroke="rgba(111,143,230,.25)" strokeWidth="14" fill="none" strokeLinecap="round" />
                  <path d="M150 0 L170 320" stroke="rgba(255,255,255,.06)" strokeWidth="8" />
                  <path d="M0 60 L500 80" stroke="rgba(255,255,255,.06)" strokeWidth="6" />
                  <path d="M330 0 L360 320" stroke="rgba(255,255,255,.05)" strokeWidth="6" />

                  <motion.path
                    d={`M${ROUTE_STOPS[0].x} ${ROUTE_STOPS[0].y} C 120 120, 190 80, ${ROUTE_STOPS[1].x} ${ROUTE_STOPS[1].y} S 380 140, ${ROUTE_STOPS[2].x} ${ROUTE_STOPS[2].y}`}
                    fill="none"
                    stroke="var(--primary-glow)"
                    strokeWidth="3.5"
                    strokeDasharray="1 0"
                    strokeLinecap="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 2, ease: "easeInOut", delay: 0.3 }}
                  />
                  {ROUTE_STOPS.map((s, i) => (
                    <motion.g
                      key={s.name}
                      initial={reduce ? false : { scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.3 + i * 0.85 }}
                      style={{ transformOrigin: `${s.x}px ${s.y}px` }}
                    >
                      <circle cx={s.x} cy={s.y} r="22" fill="var(--primary-glow)" opacity=".18" />
                      <circle cx={s.x} cy={s.y} r="14" fill="var(--primary)" stroke="#FBF4E8" strokeWidth="2.5" />
                      <text x={s.x} y={s.y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FBF4E8">
                        {i + 1}
                      </text>
                    </motion.g>
                  ))}
                </svg>
              </div>

              <ol className="mt-4 space-y-2">
                {ROUTE_STOPS.map((s, i) => (
                  <motion.li
                    key={s.slug}
                    initial={reduce ? false : { opacity: 0, x: 16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.85, duration: 0.5 }}
                  >
                    <Link
                      href={`/destinations/${s.slug}`}
                      className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2.5 text-sm transition-colors hover:bg-white/[0.08]"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="flex-1 font-medium">{s.name}</span>
                      <span className="font-mono text-[12px] text-white/45">{s.time}</span>
                    </Link>
                  </motion.li>
                ))}
              </ol>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
                <span className="text-white/50">Estimasi tiket</span>
                <span className="font-semibold tabular-nums text-[#F3C77A]">Rp30.000</span>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
