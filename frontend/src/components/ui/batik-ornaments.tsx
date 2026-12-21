import React from "react";

/**
 * Latar belakang halaman Login & Register:
 * Menggunakan bayangan Gunungan Wayang asli, siluet foto Tugu Yogyakarta asli,
 * dan tekstur batik Kawung tipis tanpa garis-garis SVG artifisial.
 */
export function BatikJogjaBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-[#FAF9F6]">
      {/* Motif Kawung sangat halus di tepi kertas */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 48%, transparent 25%, rgba(0,0,0,0.45) 75%, black 100%)",
          maskImage:
            "radial-gradient(ellipse at 50% 48%, transparent 25%, rgba(0,0,0,0.45) 75%, black 100%)",
        }}
      >
        <div className="batik-kawung absolute inset-0 text-primary opacity-[0.045]" />
      </div>

      {/* Bayangan Gunungan Wayang asli (samar di kiri atas) */}
      <div
        className="absolute -left-24 -top-10 h-[420px] w-[420px]"
        style={{
          WebkitMaskImage:
            "radial-gradient(circle at 42% 42%, black 22%, transparent 72%)",
          maskImage:
            "radial-gradient(circle at 42% 42%, black 22%, transparent 72%)",
        }}
      >
        <img
          src="/images/gunungan-shadow-bg.jpg"
          alt=""
          className="h-full w-full object-cover grayscale contrast-125 brightness-110 opacity-[0.09] mix-blend-multiply"
        />
      </div>

      {/* Siluet foto Tugu Yogyakarta asli (samar di kanan bawah) */}
      <div
        className="absolute -bottom-6 -right-4 h-[340px] w-[180px]"
        style={{
          WebkitMaskImage:
            "linear-gradient(to top, black 52%, transparent 100%), linear-gradient(to left, black 55%, transparent 100%)",
          WebkitMaskComposite: "source-in",
          maskImage:
            "radial-gradient(ellipse at 55% 65%, black 38%, transparent 78%)",
        }}
      >
        <img
          src="/images/tugu-yogyakarta-crop.jpg"
          alt=""
          className="h-full w-full object-contain object-bottom grayscale contrast-150 brightness-95 opacity-[0.11] mix-blend-multiply"
        />
      </div>
    </div>
  );
}

/**
 * Latar Hero Beranda:
 * Bayangan pertunjukan Wayang Kulit asli + siluet foto Tugu Yogyakarta asli
 * yang menyatu lembut dengan gradasi gelap editorial dan aksen batik Kawung tipis.
 */
export function JogjaHeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Lapisan foto bayangan pertunjukan Wayang Kulit asli */}
      <img
        src="/images/wayang-shadow-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center grayscale sepia-[0.28] contrast-110 opacity-[0.24]"
      />

      {/* Lapisan siluet foto Tugu Yogyakarta asli di tengah-kanan latar */}
      <div
        className="absolute bottom-0 left-[44%] hidden h-[86%] w-[260px] -translate-x-1/2 lg:block"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 62%, black 32%, transparent 72%)",
          maskImage:
            "radial-gradient(ellipse at 50% 62%, black 32%, transparent 72%)",
        }}
      >
        <img
          src="/images/tugu-yogyakarta-crop.jpg"
          alt=""
          className="h-full w-full object-contain object-bottom grayscale contrast-150 brightness-75 opacity-[0.22] mix-blend-screen"
        />
      </div>

      {/* Motif Batik Kawung sangat halus sebagai tekstur tepi */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse at 20% 35%, rgba(0,0,0,0.65) 0%, transparent 65%)",
          maskImage:
            "radial-gradient(ellipse at 20% 35%, rgba(0,0,0,0.65) 0%, transparent 65%)",
        }}
      >
        <div className="batik-kawung absolute inset-0 text-[#F3C77A] opacity-[0.045]" />
      </div>

      {/* Gradasi gelap editorial agar tipografi tetap kontras & mudah dibaca */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(95deg, rgba(20,14,10,0.92) 0%, rgba(20,14,10,0.74) 48%, rgba(20,14,10,0.82) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(20,14,10,0.35) 0%, rgba(20,14,10,0.12) 45%, rgba(20,14,10,0.92) 100%)",
        }}
      />
    </div>
  );
}
