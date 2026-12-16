"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/motion-kit";
import { SHOWCASE, TONES } from "@/lib/showcase";
import { cn } from "@/lib/utils";

/**
 * Galeri pusaka horizontal bebas (tanpa scroll-jacking vertikal).
 * Pengunjung bisa langsung scroll ke bawah kapan saja, atau geser kartu ke kanan/kiri
 * lewat tombol panah, swipe/trackpad, maupun klik-seret.
 */
export function HeritageScroll() {
  const railRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(1);

  // Drag-to-scroll state (desktop)
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setProgress(ratio);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);
    const approx = Math.min(
      SHOWCASE.length,
      Math.max(1, Math.round(ratio * (SHOWCASE.length - 1)) + 1)
    );
    setActiveIndex(approx);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.min(420, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = railRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !railRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    railRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const endDrag = () => {
    dragState.current.active = false;
    setDragging(false);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.moved = false;
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#F4EEE4] py-20 lg:py-24">
      <div className="batik-parang pointer-events-none absolute inset-0 text-primary opacity-[0.04]" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="01"
          eyebrow="Jelajah Pusaka"
          title={
            <>
              Dua belas sudut kota,{" "}
              <span className="italic text-primary">dua belas cerita.</span>
            </>
          }
          description="Dari istana air, gapura kuno Kotagede, hingga pasar batik tertua — geser ke samping atau klik panah tanpa menghambat scroll ke bawah."
          action={
            <div className="flex items-center gap-3 self-start sm:self-end">
              <span className="font-mono text-xs tabular-nums text-[#6B655E]">
                <strong className="font-semibold text-[#1C1917]">
                  {String(activeIndex).padStart(2, "0")}
                </strong>{" "}
                / {String(SHOWCASE.length).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollByCard(-1)}
                  disabled={!canPrev}
                  aria-label="Geser destinasi sebelumnya"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#1C1917]/15 bg-white text-[#1C1917] shadow-sm transition-all hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-35 disabled:hover:border-[#1C1917]/15 disabled:hover:bg-white disabled:hover:text-[#1C1917] cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard(1)}
                  disabled={!canNext}
                  aria-label="Geser destinasi berikutnya"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#1C1917]/15 bg-white text-[#1C1917] shadow-sm transition-all hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-35 disabled:hover:border-[#1C1917]/15 disabled:hover:bg-white disabled:hover:text-[#1C1917] cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          }
        />
      </div>

      {/* Horizontal Carousel Rail — bebas digeser kapan saja tanpa mengunci scroll vertikal */}
      <div className="relative">
        <div
          ref={railRef}
          onScroll={updateScrollState}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={onClickCapture}
          role="region"
          aria-label="Galeri destinasi unggulan Yogyakarta"
          className={cn(
            "no-scrollbar flex gap-5 overflow-x-auto pb-4 pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-12",
            dragging ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory"
          )}
        >
          {SHOWCASE.map((item, i) => (
            <HeritageCard key={item.slug} index={i} item={item} />
          ))}
          <Link
            href="/destinations"
            draggable={false}
            className="group flex w-[76vw] shrink-0 snap-start flex-col items-center justify-center gap-4 rounded-[28px] border-2 border-dashed border-primary/30 bg-white/50 text-center transition-colors hover:border-primary hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:w-[300px]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110">
              <ArrowUpRight className="h-7 w-7" strokeWidth={1.6} />
            </span>
            <span className="font-serif text-2xl text-[#1C1917]">Lihat semua destinasi</span>
            <span className="text-sm text-[#6B655E]">Peta interaktif &amp; filter lengkap</span>
          </Link>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mx-auto mt-6 flex w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#1C1917]/10">
          <div
            className="h-full origin-left rounded-full bg-primary transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
          />
        </div>
        <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-[#78716C] sm:inline">
          Geser atau klik panah
        </span>
      </div>
    </section>
  );
}

function HeritageCard({ item, index }: { item: (typeof SHOWCASE)[number]; index: number }) {
  const tone = TONES[item.tone];
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: Math.min(index, 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="w-[80vw] shrink-0 snap-start sm:w-[360px] lg:w-[385px]"
    >
      <Link
        href={`/destinations/${item.slug}`}
        draggable={false}
        className="group relative block h-[450px] overflow-hidden rounded-[28px] shadow-[0_18px_45px_-22px_rgba(28,25,23,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-[470px]"
        style={{ background: tone.ink }}
      >
        <img
          src={item.image}
          alt={`${item.name} — ${item.label} di ${item.area}, Yogyakarta`}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover opacity-95 transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `linear-gradient(180deg, rgba(20,14,10,0.45) 0%, transparent 32%, ${tone.ink}e8 72%, ${tone.ink}fa 100%)`,
          }}
        />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <span
            className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md shadow-sm"
            style={{ background: `${tone.soft}eb`, color: tone.solid }}
          >
            {item.label}
          </span>
          <span className="font-serif text-4xl leading-none text-white/45 transition-colors duration-300 group-hover:text-white/80">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: tone.glow }}>
            {item.area} · {item.price}
          </p>
          <h3 className="font-serif text-[2.2rem] leading-[1.05] tracking-tight">{item.name}</h3>
          <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-white/85">
            {item.tagline}
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white">
            <span className="relative">
              Lihat detail
              <span
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                style={{ background: tone.glow }}
              />
            </span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
