"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DestinationCategory } from "@/lib/api";

interface HeroSlide {
  slug: string;
  name: string;
  image: string;
  position: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    slug: "keraton-yogyakarta",
    name: "Keraton Ngayogyakarta",
    image: "/images/keraton-yogyakarta.jpg",
    position: "center 38%",
  },
  {
    slug: "taman-sari-yogyakarta",
    name: "Taman Sari Yogyakarta",
    image: "/images/taman-sari-yogyakarta.jpg",
    position: "center 45%",
  },
  {
    slug: "kampung-pusaka-kotagede",
    name: "Kampung Pusaka Kotagede",
    image: "/images/kampung-pusaka-kotagede.jpg",
    position: "center 42%",
  },
  {
    slug: "museum-benteng-vredeburg",
    name: "Museum Benteng Vredeburg",
    image: "/images/museum-benteng-vredeburg.jpg",
    position: "center 45%",
  },
];

const QUICK_CATEGORIES = [
  { slug: "cagar-budaya", label: "Cagar Budaya" },
  { slug: "desa-wisata", label: "Desa Wisata" },
  { slug: "museum", label: "Museum" },
  { slug: "kuliner-heritage", label: "Kuliner Heritage" },
];

const SLIDE_DURATION_MS = 5500;

export function HomeHero({
  searchText,
  setSearchText,
  categoryFilter,
  setCategoryFilter,
  kindFilter,
  setKindFilter,
  categories,
  onSubmit,
}: {
  searchText: string;
  setSearchText: (v: string) => void;
  categoryFilter: string;
  setCategoryFilter: (v: string) => void;
  kindFilter: string;
  setKindFilter: (v: string) => void;
  categories: DestinationCategory[];
  onSubmit: (e: React.FormEvent) => void;
}) {
  const reduce = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [formFocused, setFormFocused] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isAutoPlaying = !reduce && !formFocused && !dropdownOpen;

  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  const activeSlide = HERO_SLIDES[activeIndex];
  const quickLinks =
    categories.length > 0
      ? categories.slice(0, 4).map((c) => ({ slug: c.slug, label: c.name }))
      : QUICK_CATEGORIES;

  return (
    <section
      className="relative flex min-h-[700px] h-svh max-h-[960px] w-full flex-col justify-center overflow-hidden bg-[#161311] text-[#FAF8F4]"
      aria-label="Sorotan destinasi Kota Yogyakarta"
    >
      {/* Background slideshow full-screen otomatis dengan animasi slide & glide halus */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={activeSlide.slug}
            initial={
              reduce
                ? { opacity: 1 }
                : { opacity: 0, x: "4%", scale: 1.05 }
            }
            animate={{ opacity: 1, x: "0%", scale: 1 }}
            exit={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, x: "-3%", scale: 1.01 }
            }
            transition={{
              duration: reduce ? 0 : 1.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.image}
              alt=""
              style={{ objectPosition: activeSlide.position }}
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Scrim pelindung kontras teks atas, tengah & bawah agar terbaca tajam di desktop maupun HP */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,13,11,0.62) 0%, rgba(16,13,11,0.44) 36%, rgba(16,13,11,0.54) 68%, rgba(16,13,11,0.82) 100%)",
          }}
        />
      </div>

      {/* Konten inti rata tengah */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-10 pt-24 text-center sm:px-8 lg:px-12">
        <h1 className="max-w-4xl font-serif text-4xl font-normal leading-[1.06] tracking-[-0.02em] text-[#FAF8F4] sm:text-5xl lg:text-[4.25rem] [text-shadow:0_2px_18px_rgba(0,0,0,0.38)]">
          Kenali wajah asli Kota Yogyakarta.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#FAF8F4]/92 sm:text-[17.5px] [text-shadow:0_1px_10px_rgba(0,0,0,0.38)]">
          Cari cagar budaya, desa wisata, dan museum terverifikasi — lengkap dengan
          tarif resmi, ulasan pengunjung, dan penyusun rute harian.
        </p>

        {/* Kotak pencarian 3 kolom putih solid */}
        <form
          onSubmit={onSubmit}
          onFocus={() => setFormFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setFormFocused(false);
            }
          }}
          className="mt-7 w-full max-w-[900px] rounded-[16px] bg-white p-2.5 text-left text-[#181614] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.48)] sm:mt-9"
        >
          <div className="grid grid-cols-1 gap-0 lg:grid-cols-[1.45fr_1fr_1fr_auto] lg:items-center">
            <label className="block border-b border-[#EAE4D9] px-3.5 py-2.5 lg:border-b-0 lg:border-r lg:border-[#E6E0D6] lg:py-2">
              <span className="block text-[11px] font-bold uppercase tracking-[0.07em] text-[#575047]">
                Tujuan
              </span>
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Taman Sari, Kotagede, museum..."
                className="mt-0.5 w-full bg-transparent text-[14.5px] font-medium text-[#181614] placeholder:text-[#8A8278] focus:outline-none"
              />
            </label>

            <div className="block border-b border-[#EAE4D9] px-3.5 py-2.5 lg:border-b-0 lg:border-r lg:border-[#E6E0D6] lg:py-2">
              <span className="block text-[11px] font-bold uppercase tracking-[0.07em] text-[#575047]">
                Kategori
              </span>
              <div className="mt-0.5">
                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                  onOpenChange={setDropdownOpen}
                >
                  <SelectTrigger
                    aria-label="Pilih kategori wisata"
                    className="h-6 w-full justify-between border-0 bg-transparent px-0 py-0 text-[14.5px] font-medium text-[#181614] shadow-none ring-0 focus:ring-0 focus-visible:ring-0 cursor-pointer [&>svg]:h-4 [&>svg]:w-4 [&>svg]:text-[#575047]"
                  >
                    <SelectValue placeholder="Semua Kategori" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-[#DFD8CC] bg-white text-[#181614] shadow-lg">
                    <SelectItem value="all">Semua Kategori</SelectItem>
                    {quickLinks.map((c) => (
                      <SelectItem key={c.slug} value={c.slug}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="block px-3.5 py-2.5 lg:py-2">
              <span className="block text-[11px] font-bold uppercase tracking-[0.07em] text-[#575047]">
                Jenis Wisata
              </span>
              <div className="mt-0.5">
                <Select
                  value={kindFilter}
                  onValueChange={setKindFilter}
                  onOpenChange={setDropdownOpen}
                >
                  <SelectTrigger
                    aria-label="Pilih jenis wisata"
                    className="h-6 w-full justify-between border-0 bg-transparent px-0 py-0 text-[14.5px] font-medium text-[#181614] shadow-none ring-0 focus:ring-0 focus-visible:ring-0 cursor-pointer [&>svg]:h-4 [&>svg]:w-4 [&>svg]:text-[#575047]"
                  >
                    <SelectValue placeholder="Objek & Desa Wisata" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-[#DFD8CC] bg-white text-[#181614] shadow-lg">
                    <SelectItem value="all">Objek &amp; Desa Wisata</SelectItem>
                    <SelectItem value="attraction">Objek Wisata</SelectItem>
                    <SelectItem value="tourism_village">Desa Wisata</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 h-[48px] w-full rounded-[11px] bg-[#9A3412] px-7 text-[14.5px] font-bold text-[#FAF8F4] transition-colors hover:bg-[#7C2D12] active:bg-[#5B1F0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412] focus-visible:ring-offset-2 cursor-pointer lg:ml-2 lg:mt-0 lg:h-[52px] lg:w-auto"
            >
              Cari Destinasi
            </button>
          </div>
        </form>
      </div>

      {/* Indikator progres slide tipis & senyap di bagian bawah (tanpa teks atau tombol bar) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex justify-center gap-2 px-5"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <span
              key={slide.slug}
              className="relative h-[3px] w-11 overflow-hidden rounded-full bg-white/25"
            >
              {isCurrent && (
                <motion.span
                  key={`${activeIndex}-${isAutoPlaying ? "play" : "pause"}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-[#F2CB7F]"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{
                    duration: isAutoPlaying ? SLIDE_DURATION_MS / 1000 : 0.35,
                    ease: "linear",
                  }}
                />
              )}
            </span>
          );
        })}
      </div>
    </section>
  );
}
