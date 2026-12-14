"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, MoveRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/motion-kit";
import { SHOWCASE, TONES } from "@/lib/showcase";

function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

/**
 * Galeri pusaka dengan scroll horizontal yang dikendalikan scroll vertikal (desktop),
 * dan carousel swipe dengan snap di mobile.
 */
export function HeritageScroll() {
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const pinned = isDesktop && !reduce;

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    if (!pinned) return;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      setDistance(Math.max(0, track.scrollWidth - window.innerWidth + 48));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#F4EEE4]"
      style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className="batik-parang pointer-events-none absolute inset-0 text-primary opacity-[0.04]" />
      <div
        className={
          pinned
            ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden"
            : "relative py-20"
        }
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            index="01"
            eyebrow="Jelajah Pusaka"
            title={
              <>
                Delapan sudut kota,{" "}
                <span className="italic text-primary">delapan cerita.</span>
              </>
            }
            description="Dari istana air sampai kampung perak — gulir untuk menyusuri kota seperti membuka lembar demi lembar buku perjalanan."
            action={
              <p className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#9C948B] sm:flex">
                {pinned ? "Gulir" : "Geser"} <MoveRight className="h-4 w-4" strokeWidth={1.6} />
              </p>
            }
          />
        </div>

        <motion.div
          ref={trackRef}
          style={pinned ? { x } : undefined}
          className={
            pinned
              ? "flex w-max gap-6 pl-[max(1rem,calc((100vw-80rem)/2+2rem))] pr-12"
              : "no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-6"
          }
        >
          {SHOWCASE.map((item, i) => (
            <HeritageCard key={item.slug} index={i} item={item} />
          ))}
          <Link
            href="/destinations"
            className="group flex w-[70vw] shrink-0 snap-start flex-col items-center justify-center gap-4 rounded-[28px] border-2 border-dashed border-primary/30 text-center transition-colors hover:border-primary hover:bg-primary-soft sm:w-[300px]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110">
              <ArrowUpRight className="h-7 w-7" strokeWidth={1.6} />
            </span>
            <span className="font-serif text-2xl text-[#1C1917]">Lihat semua destinasi</span>
            <span className="text-sm text-[#6B655E]">Peta interaktif & filter lengkap</span>
          </Link>
        </motion.div>

        {pinned && (
          <div className="mx-auto mt-10 w-full max-w-7xl px-8">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#1C1917]/10">
              <motion.div style={{ scaleX: smooth }} className="h-full origin-left bg-primary" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function HeritageCard({ item, index }: { item: (typeof SHOWCASE)[number]; index: number }) {
  const tone = TONES[item.tone];
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="w-[78vw] shrink-0 snap-start sm:w-[380px] lg:w-[400px]"
    >
      <Link
        href={`/destinations/${item.slug}`}
        className="group relative block h-[480px] overflow-hidden rounded-[28px] lg:h-[min(62vh,540px)]"
        style={{ background: tone.ink }}
      >
        <img
          src={item.image}
          alt={item.name}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition-all duration-[1.2s] ease-out group-hover:scale-110 group-hover:opacity-100"
        />
        <div
          className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-85"
          style={{
            background: `linear-gradient(180deg, rgba(20,14,10,0.48) 0%, transparent 28%, ${tone.ink}ee 78%, ${tone.ink}fa 100%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-0 mix-blend-color transition-opacity duration-700 group-hover:opacity-35"
          style={{ background: tone.solid }}
        />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <span
            className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md"
            style={{ background: `${tone.soft}e6`, color: tone.solid }}
          >
            {item.label}
          </span>
          <span className="font-serif text-5xl leading-none text-white/25 transition-colors duration-500 group-hover:text-white/60">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.24em]" style={{ color: tone.glow }}>
            {item.area} · {item.price}
          </p>
          <h3 className="font-serif text-[2.6rem] leading-none tracking-tight">{item.name}</h3>
          <p className="mt-3 max-h-0 overflow-hidden text-[14px] leading-relaxed text-white/75 opacity-0 transition-all duration-700 ease-out group-hover:max-h-24 group-hover:opacity-100 max-lg:max-h-24 max-lg:opacity-100">
            {item.tagline}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">
            <span className="relative">
              Lihat detail
              <span
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                style={{ background: tone.glow }}
              />
            </span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
