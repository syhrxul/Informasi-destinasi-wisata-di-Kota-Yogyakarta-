"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";
export { JogjaRouteMapSection as ItineraryCta } from "@/components/home/jogja-route-map";

const CATEGORY_META: Record<
  string,
  { image: string; description: string }
> = {
  "cagar-budaya": {
    image: "/images/taman-sari-yogyakarta.jpg",
    description: "Keraton, istana air, masjid pusaka, dan tengara Sumbu Filosofis.",
  },
  "desa-wisata": {
    image: "/images/kampung-pusaka-kotagede.jpg",
    description: "Kampung perajin perak, koridor mural, dan keseharian warga lokal.",
  },
  museum: {
    image: "/images/museum-benteng-vredeburg.jpg",
    description: "Arsip sejarah perjuangan, koleksi budaya Jawa, hingga galeri seni.",
  },
  "kuliner-heritage": {
    image: "/images/pasar-beringharjo.jpg",
    description: "Pasar tradisional, sentra batik, dan kuliner legendaris kota.",
  },
};

export function CategoryEditorialGrid({
  categories,
  counts,
}: {
  categories: { name: string; slug: string }[];
  counts: Record<string, number>;
}) {
  return (
    <section className="relative overflow-hidden bg-[#FAF8F4] py-20 lg:py-24">
      <BatikBandTexture pattern="truntum" tone="ivory" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DFD8CC] pb-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-normal tracking-[-0.015em] text-[#181614] sm:text-4xl">
              Telusuri menurut minat
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#3F3A34]">
              Pilih kategori yang sesuai dengan ritme perjalananmu — dari situs
              sejarah hingga kampung wisata yang lebih lengang.
            </p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] underline underline-offset-4 transition-colors hover:text-[#7C2D12]"
          >
            <span>Lihat seluruh katalog</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </Link>
        </div>

        {/* Kartu kategori timbul dengan animasi ornamen batik kawung semi-memutar saat hover */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat.slug] ?? {
              image: "/images/keraton-yogyakarta.jpg",
              description: "Destinasi terkurasi di Kota Yogyakarta.",
            };
            const count = counts[cat.slug];

            return (
              <Link
                key={cat.slug}
                href={`/destinations?category=${encodeURIComponent(cat.slug)}`}
                className="card-elevated group relative flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0]">
                  <img
                    src={meta.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  {typeof count === "number" && count > 0 && (
                    <span className="absolute left-3.5 top-3.5 rounded-md bg-[#181614]/88 px-2.5 py-1 text-xs font-semibold tabular-nums text-[#FAF8F4]">
                      {count} tempat
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F4] text-[#181614] shadow-md transition-all duration-300 group-hover:bg-[#9A3412] group-hover:text-[#FAF8F4]">
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2}
                    />
                  </span>
                </div>

                <div className="relative flex flex-1 flex-col justify-between overflow-hidden p-5">
                  {/* Animasi batik kawung semi-memutar dari referensi web awal */}
                  <div
                    aria-hidden="true"
                    className="batik-kawung pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rotate-12 text-[#9A3412] opacity-[0.11] transition-transform duration-700 ease-out group-hover:rotate-45 group-hover:scale-125 group-hover:opacity-[0.18]"
                  />
                  <div className="relative z-10">
                    <h3 className="font-serif text-[1.35rem] font-normal text-[#181614] transition-colors group-hover:text-[#9A3412]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#3F3A34]">
                      {meta.description}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const JOGJA_TIMELINE = [
  {
    year: "1755",
    title: "Berdirinya Ngayogyakarta Hadiningrat",
    detail:
      "Pasca Perjanjian Giyanti, Sri Sultan Hamengkubuwono I mendirikan Keraton Yogyakarta di alas Mentaok dengan tata ruang Sumbu Filosofis dari Panggung Krapyak hingga Tugu.",
  },
  {
    year: "1758",
    title: "Taman Sari dan Pasar Beringharjo",
    detail:
      "Kompleks taman air kerajaan Taman Sari dan pusat niaga Pasar Beringharjo mulai dibangun sebagai jantung kehidupan budaya dan ekonomi warga.",
  },
  {
    year: "1889",
    title: "Tugu Pal Putih (Tugu Yogyakarta)",
    detail:
      "Setelah gempa 1867 meruntuhkan Tugu Golong-Gilig, monumen dibangun kembali menjadi Tugu Pal Putih yang kini menjadi tengara utama kota.",
  },
  {
    year: "1946–1949",
    title: "Ibu Kota Republik Indonesia",
    detail:
      "Yogyakarta menjadi pusat pemerintahan darurat Republik Indonesia dan saksi perjuangan mempertahankan kemerdekaan di kawasan Titik Nol dan Vredeburg.",
  },
  {
    year: "2023",
    title: "Warisan Dunia UNESCO",
    detail:
      "Sumbu Filosofis Yogyakarta dan tengara bersejarahnya resmi ditetapkan sebagai Situs Warisan Dunia UNESCO berkat harmoni arsitektur dan tradisi hidupnya.",
  },
];

export function JogjaHistorySection() {
  return (
    <section className="relative overflow-hidden border-y border-[#DFD8CC] bg-[#FAF8F4] py-20 lg:py-24">
      <BatikSectionDivider className="absolute inset-x-0 top-0" />
      <BatikBandTexture pattern="truntum" tone="ivory" />

      {/* Siluet Wayang Gunungan Keraton asli sebagai pembuka bab sejarah Yogyakarta */}
      <WayangFigure
        figure="gunungan"
        tone="paper"
        className="bottom-4 left-[6%] hidden h-[330px] w-[260px] lg:block"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5 lg:sticky lg:top-24">
            <h2 className="font-serif text-3xl font-normal leading-[1.15] tracking-[-0.015em] text-[#181614] sm:text-4xl">
              Dari alas Mentaok menuju kota pusaka dunia.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#3F3A34]">
              Yogyakarta lahir bukan sekadar sebagai pusat pemerintahan, melainkan
              ruang hidup yang menyatukan filosofi Jawa, arsitektur, dan keramahan
              warga. Mengenal jejak sejarahnya membuat kunjungan ke keraton,
              kampung pusaka, maupun museum terasa jauh lebih utuh.
            </p>
            <blockquote className="panel-elevated relative overflow-hidden rounded-2xl p-6 font-serif text-lg leading-snug text-[#181614]">
              <div
                aria-hidden="true"
                className="batik-kawung pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rotate-12 text-[#9A3412] opacity-[0.09]"
              />
              <span className="relative z-10">
                &ldquo;Yogyakarta bukan cuma Malioboro — ada lorong Kotagede,
                kampung perajin, dan museum sunyi yang menyimpan jiwa kota.&rdquo;
              </span>
            </blockquote>
          </div>

          <ol className="space-y-4 lg:col-span-7">
            {JOGJA_TIMELINE.map((item) => (
              <li
                key={item.year}
                className="card-elevated rounded-2xl p-5 sm:p-6"
              >
                <div className="grid gap-3 sm:grid-cols-[118px_1fr] sm:items-start sm:gap-5">
                  <span className="inline-flex w-fit items-center justify-center rounded-lg bg-[#9A3412] px-3 py-1.5 text-xs font-bold tabular-nums text-[#FAF8F4]">
                    {item.year}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl font-normal text-[#181614]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#3F3A34]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
