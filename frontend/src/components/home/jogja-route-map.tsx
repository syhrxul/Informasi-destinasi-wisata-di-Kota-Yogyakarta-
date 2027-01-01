"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Compass,
  Pause,
  Play,
  Ticket,
} from "lucide-react";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";

interface SimpleRouteStop {
  step: number;
  shortName: string;
  name: string;
  image: string;
  time: string;
  duration: string;
  price: string;
  cumulativeDuration: string;
  cumulativeCost: string;
  slug: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
}

const ROUTE_STOPS: SimpleRouteStop[] = [
  {
    step: 1,
    shortName: "Taman Sari",
    name: "Taman Sari Yogyakarta",
    image: "/images/taman-sari-yogyakarta.jpg",
    time: "09.00 WIB",
    duration: "1 jam 30 mnt",
    price: "Rp15.000",
    cumulativeDuration: "1 jam 30 mnt",
    cumulativeCost: "Rp15.000",
    slug: "taman-sari-yogyakarta",
    x: 112,
    y: 282,
    labelX: 136,
    labelY: 287,
  },
  {
    step: 2,
    shortName: "Pasar Beringharjo",
    name: "Pasar Beringharjo",
    image: "/images/pasar-beringharjo.jpg",
    time: "11.30 WIB",
    duration: "1 jam 30 mnt",
    price: "Gratis",
    cumulativeDuration: "3 jam",
    cumulativeCost: "Rp15.000",
    slug: "pasar-beringharjo",
    x: 392,
    y: 122,
    labelX: 416,
    labelY: 127,
  },
  {
    step: 3,
    shortName: "Benteng Vredeburg",
    name: "Museum Benteng Vredeburg",
    image: "/images/museum-benteng-vredeburg.jpg",
    time: "13.30 WIB",
    duration: "1 jam 30 mnt",
    price: "Rp15.000",
    cumulativeDuration: "4 jam 30 mnt",
    cumulativeCost: "Rp30.000",
    slug: "museum-benteng-vredeburg",
    x: 430,
    y: 234,
    labelX: 430,
    labelY: 266,
  },
];

/**
 * Jalur jalan raya ringkas Yogyakarta (1 -> 2 -> 3) dengan belokan jalan 90 derajat yang bersih.
 */
const SIMPLE_STREET_PATH =
  "M 112 282 L 112 96 Q 112 80 128 80 L 376 80 Q 392 80 392 96 L 392 218 Q 392 234 408 234 L 430 234";

const STEP_PROGRESS = [0.05, 0.74, 1];

export function JogjaRouteMapSection() {
  const reduce = useReducedMotion();
  const [activeStep, setActiveStep] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (reduce || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % ROUTE_STOPS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [reduce, isPaused]);

  const activeStop = ROUTE_STOPS[activeStep];

  return (
    <section className="relative overflow-hidden bg-[#F2EEE6] py-14 lg:py-16">
      <BatikSectionDivider className="absolute inset-x-0 top-0" />
      <BatikBandTexture pattern="parang" tone="stone" />

      {/* Aksen siluet Wayang Kulit Arjuna & Semar di latar atas (termasuk versi halus di HP) */}
      <WayangFigure
        figure="arjuna"
        tone="paper"
        className="-left-8 top-4 hidden h-[260px] w-[205px] xl:block"
      />
      <WayangFigure
        figure="semar"
        tone="paper"
        className="-right-4 top-2 h-[145px] w-[120px] opacity-80 sm:h-[190px] sm:w-[160px] lg:-right-6 lg:-top-2 lg:h-[240px] lg:w-[200px] lg:opacity-100"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Header Editorial Ringkas */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-normal leading-[1.12] tracking-[-0.015em] text-[#181614] sm:text-[2.55rem]">
              Susun rute harian{" "}
              <span className="text-[#9A3412]">tanpa repot.</span>
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3F3A34]">
              Pilih tujuan, ikuti alur rute di peta, dan lihat estimasi waktu
              serta biaya tiket secara otomatis — tanpa perlu login dulu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/itineraries"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#9A3412] px-5 text-sm font-bold text-[#FAF8F4] shadow-[0_10px_24px_-8px_rgba(154,52,18,0.52)] transition-colors hover:bg-[#7C2D12] active:bg-[#5B1F0B]"
            >
              <span>Mulai Susun Rencana</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
            <Link
              href="/recommendations"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#CFC7B9] bg-white px-5 text-sm font-bold text-[#181614] shadow-xs transition-colors hover:border-[#181614]"
            >
              <Compass className="h-4 w-4 text-[#9A3412]" strokeWidth={2} />
              <span>Coba Rekomendasi</span>
            </Link>
          </div>
        </div>

        {/* Peta Ringkas (Kiri 7 Kolom) + 3 Perhentian & Total Otomatis (Kanan 5 Kolom) */}
        <div
          className="grid items-stretch gap-5 lg:grid-cols-12"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* KIRI: Peta Jalan Yogyakarta Sederhana & Mudah Dipahami Sekilas */}
          <div className="panel-elevated relative overflow-hidden rounded-[22px] p-2 sm:p-2.5 lg:col-span-7">
            <div className="relative aspect-[640/356] w-full overflow-hidden rounded-[16px] border border-[#DDD3C3] bg-[#F6F1E6] lg:h-full lg:aspect-auto">
              {/* Tombol Jeda / Putar tunggal yang tenang di pojok kanan atas */}
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Putar animasi rute" : "Jeda animasi rute"}
                className="absolute right-2.5 top-2.5 z-20 inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#CFC7B9] bg-white/95 px-2.5 text-[11.5px] font-bold text-[#181614] shadow-xs transition-colors hover:border-[#9A3412] hover:text-[#9A3412] cursor-pointer sm:right-3 sm:top-3"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>Putar</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" strokeWidth={2.2} />
                    <span>Jeda</span>
                  </>
                )}
              </button>

              <svg
                viewBox="0 0 640 356"
                className="block h-full w-full"
                role="img"
                aria-label="Animasi alur perjalanan di peta jalan Yogyakarta dari Taman Sari ke Pasar Beringharjo dan Museum Benteng Vredeburg"
              >
                {/* Kertas peta bersih tanpa kotak-kotak berlebih */}
                <rect width="640" height="356" fill="#F6F1E6" />

                {/* Alun-Alun Utara (1 penanda hijau ikonik) */}
                <rect
                  x="246"
                  y="254"
                  width="118"
                  height="54"
                  rx="8"
                  fill="#DAE5D2"
                  stroke="#BFD0B4"
                  strokeWidth="1.2"
                />
                <circle cx="297" cy="276" r="5" fill="#8EAD82" />
                <circle cx="313" cy="276" r="5" fill="#8EAD82" />
                <text
                  x="305"
                  y="298"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="#445C3C"
                >
                  ALUN-ALUN
                </text>

                {/* Sungai Kali Code halus di sisi kanan */}
                <path
                  d="M 564 -10 C 552 84, 580 176, 560 264 S 548 320, 564 366"
                  stroke="#C4D7E4"
                  strokeWidth="18"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* 4 Jalan Utama Yogyakarta yang Bersih & Terbaca */}
                <g fill="none" stroke="#D8CEBE" strokeLinecap="round">
                  <line x1="392" y1="0" x2="392" y2="356" strokeWidth="16" />
                  <line x1="0" y1="234" x2="640" y2="234" strokeWidth="14" />
                  <line x1="0" y1="80" x2="640" y2="80" strokeWidth="12" />
                  <line x1="112" y1="0" x2="112" y2="356" strokeWidth="12" />
                </g>
                <g fill="none" stroke="#FFFFFF" strokeLinecap="round">
                  <line x1="392" y1="0" x2="392" y2="356" strokeWidth="12.5" />
                  <line x1="0" y1="234" x2="640" y2="234" strokeWidth="10.5" />
                  <line x1="0" y1="80" x2="640" y2="80" strokeWidth="8.5" />
                  <line x1="112" y1="0" x2="112" y2="356" strokeWidth="8.5" />
                </g>

                {/* Hanya 2 label geografi utama agar peta super bersih */}
                <text
                  x="392"
                  y="32"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#6E655A"
                  letterSpacing="0.06em"
                >
                  JL. MALIOBORO
                </text>
                <text
                  x="554"
                  y="336"
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="700"
                  fill="#4F748F"
                  letterSpacing="0.05em"
                >
                  KALI CODE
                </text>

                {/* Jalur rute penuh tipis (panduan arah) */}
                <path
                  d={SIMPLE_STREET_PATH}
                  fill="none"
                  stroke="#E1C6B5"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Jalur rute aktif Sogan Tugu mengikuti belokan jalan */}
                <motion.path
                  d={SIMPLE_STREET_PATH}
                  fill="none"
                  stroke="#9A3412"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
                  whileInView={{ pathLength: STEP_PROGRESS[activeStep] }}
                  animate={{ pathLength: STEP_PROGRESS[activeStep] }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: reduce ? 0 : 1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />

                {/* Label jarak ringkas tepat di sisi jalur */}
                <g>
                  <rect
                    x="212"
                    y="48"
                    width="82"
                    height="22"
                    rx="11"
                    fill="#FFFFFF"
                    stroke="#DDD3C3"
                    strokeWidth="1"
                  />
                  <text
                    x="253"
                    y="62.5"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#3F3A34"
                  >
                    1,8 km &middot; 8 mnt
                  </text>

                  <rect
                    x="306"
                    y="170"
                    width="74"
                    height="22"
                    rx="11"
                    fill="#FFFFFF"
                    stroke="#DDD3C3"
                    strokeWidth="1"
                  />
                  <text
                    x="343"
                    y="184.5"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#3F3A34"
                  >
                    400 m &middot; 5 mnt
                  </text>
                </g>

                {/* Panah navigasi tunggal yang melaju & berbelok halus di jalan */}
                {!reduce && !isPaused && (
                  <g aria-hidden="true">
                    <animateMotion
                      dur="8.5s"
                      repeatCount="indefinite"
                      rotate="auto"
                      path={SIMPLE_STREET_PATH}
                    />
                    <circle r="13" fill="#9A3412" opacity="0.18" />
                    <circle
                      r="8.5"
                      fill="#9A3412"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                    />
                    <polygon points="-2.5,-3.6 4.5,0 -2.5,3.6 -1,0" fill="#FAF8F4" />
                  </g>
                )}

                {/* 3 Pin Tujuan Interaktif */}
                {ROUTE_STOPS.map((stop, idx) => {
                  const isActive = activeStep === idx;
                  const isReached = idx <= activeStep;
                  return (
                    <g
                      key={stop.slug}
                      style={{ cursor: "pointer" }}
                      onClick={() => setActiveStep(idx)}
                    >
                      <motion.circle
                        cx={stop.x}
                        cy={stop.y}
                        fill={isActive ? "#9A3412" : "#181614"}
                        initial={false}
                        animate={{
                          r: isActive ? 22 : 16,
                          opacity: isActive ? 0.2 : 0.08,
                        }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      />
                      <circle
                        cx={stop.x}
                        cy={stop.y}
                        r="13.5"
                        fill={
                          isActive
                            ? "#9A3412"
                            : isReached
                            ? "#181614"
                            : "#FFFFFF"
                        }
                        stroke={isActive ? "#F2CB7F" : "#181614"}
                        strokeWidth={isActive ? "2.6" : "2"}
                      />
                      <text
                        x={stop.x}
                        y={stop.y + 4.5}
                        textAnchor="middle"
                        fontSize="12.5"
                        fontWeight="700"
                        fill={isActive || isReached ? "#FAF8F4" : "#181614"}
                      >
                        {stop.step}
                      </text>
                      <text
                        x={stop.labelX}
                        y={stop.labelY}
                        textAnchor={stop.step === 3 ? "middle" : "start"}
                        fontSize="13"
                        fontWeight="700"
                        stroke="#F6F1E6"
                        strokeWidth="4.5"
                        paintOrder="stroke"
                        fill={isActive ? "#9A3412" : "#181614"}
                      >
                        {stop.shortName}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* KANAN: 3 Perhentian Ringkas + Hitung Otomatis */}
          <div className="panel-elevated relative flex flex-col justify-between overflow-hidden rounded-[22px] p-5 lg:col-span-5">
            <div
              aria-hidden="true"
              className="batik-truntum pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 text-[#9A3412] opacity-[0.07]"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3 border-b border-[#E6E0D6] pb-3.5">
                <h3 className="font-serif text-xl font-normal text-[#181614]">
                  Rute Pusaka Kraton
                </h3>
                <span className="rounded-lg bg-[#181614] px-2.5 py-1 text-xs font-bold tabular-nums text-[#FAF8F4]">
                  3 tujuan
                </span>
              </div>

              <ol className="mt-4 space-y-2.5">
                {ROUTE_STOPS.map((stop, idx) => {
                  const isActive = activeStep === idx;
                  return (
                    <li key={stop.slug}>
                      <button
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-all duration-300 cursor-pointer ${
                          isActive
                            ? "bg-[#9A3412] text-[#FAF8F4] shadow-[0_10px_24px_-10px_rgba(154,52,18,0.6)]"
                            : "border border-[#E6E0D6] bg-[#FAF8F4] text-[#181614] hover:border-[#9A3412]/45 hover:bg-white"
                        }`}
                      >
                        <div className="relative h-13 w-16 shrink-0 overflow-hidden rounded-lg bg-[#EFEAE0]">
                          <img
                            src={stop.image}
                            alt={stop.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          <span
                            className={`absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold tabular-nums ${
                              isActive
                                ? "bg-[#F2CB7F] text-[#181614]"
                                : "bg-[#181614]/88 text-[#FAF8F4]"
                            }`}
                          >
                            {stop.step}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-bold sm:text-[14.5px]">
                            {stop.name}
                          </p>
                          <p
                            className={`mt-0.5 text-xs font-medium ${
                              isActive ? "text-[#FAF8F4]/88" : "text-[#3F3A34]"
                            }`}
                          >
                            {stop.time} &middot; {stop.duration}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold tabular-nums ${
                            isActive
                              ? "bg-[#FAF8F4] text-[#9A3412]"
                              : "bg-[#EAE4D9] text-[#181614]"
                          }`}
                        >
                          {stop.price}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Strip Total Otomatis */}
            <div className="relative z-10 mt-5 flex items-center justify-between gap-3 border-t border-[#E6E0D6] pt-4">
              <div>
                <p className="text-xs font-medium text-[#3F3A34]">
                  Total otomatis ({activeStop.step} tujuan)
                </p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-[#181614]">
                  {activeStop.cumulativeDuration}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#181614] px-4 py-2.5 text-sm font-bold tabular-nums text-[#F2CB7F]">
                <Ticket className="h-4 w-4" />
                <span>{activeStop.cumulativeCost}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
