"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SHOWCASE } from "@/lib/showcase";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";
import { cn } from "@/lib/utils";

/**
 * Galeri sorotan horizontal bebas (tanpa scroll-jacking vertikal).
 * Pengunjung bisa langsung scroll ke bawah kapan saja, atau geser kartu ke kanan/kiri
 * lewat tombol panah, swipe/trackpad, maupun klik-seret.
 */
export function HeritageScroll() {
  const railRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(1);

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
    <section className="relative overflow-hidden border-b border-[#E6E0D6] bg-[#F2EEE6] py-20 lg:py-24">
      <BatikBandTexture pattern="parang" tone="stone" />
      <WayangFigure
        figure="arjuna"
        tone="paper"
        flip
        className="-right-4 top-2 h-[150px] w-[120px] opacity-80 lg:-right-6 lg:-top-2 lg:h-[260px] lg:w-[210px] lg:opacity-100"
      />
      <BatikSectionDivider className="absolute inset-x-0 bottom-0" />
      <div className="relative z-10 mx-auto mb-10 flex w-full max-w-7xl flex-col justify-between gap-5 px-5 sm:px-8 md:flex-row md:items-end lg:px-12">
        <div className="max-w-2xl">
          <h2 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-4xl">
            Menyusuri sudut kota dan cita rasa.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#3F3A34]">
            Dari istana air, gapura kuno Kotagede, hingga pasar batik tertua —
            geser ke samping atau klik panah tanpa menghambat scroll ke bawah.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-end">
          <span className="text-sm font-medium tabular-nums text-[#3F3A34]">
            <strong className="font-bold text-[#181614]">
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_4px_12px_-4px_rgba(24,22,20,0.16)] transition-all hover:border-[#9A3412] hover:bg-[#9A3412] hover:text-[#FAF8F4] disabled:opacity-35 disabled:hover:border-[#CFC7B9] disabled:hover:bg-white disabled:hover:text-[#181614] cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Geser destinasi berikutnya"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CFC7B9] bg-white text-[#181614] shadow-[0_4px_12px_-4px_rgba(24,22,20,0.16)] transition-all hover:border-[#9A3412] hover:bg-[#9A3412] hover:text-[#FAF8F4] disabled:opacity-35 disabled:hover:border-[#CFC7B9] disabled:hover:bg-white disabled:hover:text-[#181614] cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel Rail */}
      <div className="relative z-10">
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
            "no-scrollbar flex gap-5 overflow-x-auto pb-6 pt-2 pl-5 pr-5 sm:pl-8 sm:pr-8 lg:pl-[max(3rem,calc((100vw-80rem)/2+3rem))] lg:pr-12",
            dragging ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory"
          )}
        >
          {SHOWCASE.map((item, i) => (
            <HeritageCard key={item.slug} index={i} item={item} />
          ))}

          <Link
            href="/destinations"
            draggable={false}
            className="group flex w-[76vw] shrink-0 snap-start flex-col items-center justify-center gap-4 rounded-[22px] border border-[#D4CCB9] bg-white px-6 text-center shadow-[0_14px_34px_-16px_rgba(24,22,20,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#9A3412] hover:shadow-[0_22px_48px_-18px_rgba(24,22,20,0.26)] sm:w-[300px]"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#9A3412] text-[#FAF8F4] shadow-[0_8px_20px_-6px_rgba(154,52,18,0.5)] transition-transform duration-300 group-hover:scale-105">
              <ArrowUpRight className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <span className="font-serif text-2xl font-normal text-[#181614]">
              Lihat semua destinasi
            </span>
            <span className="text-sm font-medium text-[#3F3A34]">
              Peta interaktif &amp; filter lengkap
            </span>
          </Link>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mx-auto mt-4 flex w-full max-w-7xl items-center gap-4 px-5 sm:px-8 lg:px-12">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#181614]/14">
          <div
            className="h-full origin-left rounded-full bg-[#9A3412] transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
          />
        </div>
        <span className="hidden text-xs font-semibold uppercase tracking-[0.12em] text-[#3F3A34] sm:inline">
          Geser atau klik panah
        </span>
      </div>
    </section>
  );
}

function HeritageCard({
  item,
  index,
}: {
  item: (typeof SHOWCASE)[number];
  index: number;
}) {
  return (
    <div className="w-[80vw] shrink-0 snap-start sm:w-[345px] lg:w-[370px]">
      <Link
        href={`/destinations/${item.slug}`}
        draggable={false}
        className="group relative block h-[450px] overflow-hidden rounded-[22px] bg-[#181614] shadow-[0_18px_42px_-16px_rgba(24,22,20,0.42)] ring-1 ring-black/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_56px_-18px_rgba(24,22,20,0.52)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412] sm:h-[465px]"
      >
        <img
          src={item.image}
          alt={`${item.name} — ${item.label} di ${item.area}, Yogyakarta`}
          draggable={false}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(20,16,13,0.42) 0%, rgba(20,16,13,0.06) 34%, rgba(20,16,13,0.72) 70%, rgba(20,16,13,0.94) 100%)",
          }}
        />

        {/* Ornamen batik kawung halus semi-memutar di sudut saat hover */}
        <div
          aria-hidden="true"
          className="batik-kawung pointer-events-none absolute -right-10 -top-10 h-44 w-44 rotate-12 text-[#F2CB7F] opacity-[0.14] transition-transform duration-700 ease-out group-hover:rotate-45 group-hover:scale-110"
        />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <span className="rounded-md bg-[#FAF8F4] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#181614] shadow-sm">
            {item.label}
          </span>
          <span className="font-serif text-3xl leading-none text-white/65 tabular-nums transition-colors duration-300 group-hover:text-white">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6 text-[#FAF8F4]">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#F2CB7F] tabular-nums">
            {item.area} &middot; {item.price}
          </p>
          <h3 className="font-serif text-[2rem] font-normal leading-[1.08] tracking-[-0.015em] text-white">
            {item.name}
          </h3>
          <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#FAF8F4]/90">
            {item.tagline}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
            <span className="border-b border-[#F2CB7F]/70 pb-0.5 transition-colors group-hover:border-[#F2CB7F]">
              Lihat detail
            </span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </span>
        </div>
      </Link>
    </div>
  );
}
