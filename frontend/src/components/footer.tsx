import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JogloPinIcon } from "@/components/ui/logo";
import { PALETTE_ORDER, TONES } from "@/lib/showcase";

export function Footer() {
  return (
    <footer className="grain relative isolate mt-16 overflow-hidden bg-ink text-[#FBF4E8]">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="orb -top-32 right-[10%] h-80 w-80 bg-primary-glow/20" />
        <div className="batik-kawung absolute inset-0 text-[#F3C77A] opacity-[0.04]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <JogloPinIcon className="h-7 w-7 text-primary-glow" />
              <span className="font-serif text-2xl font-semibold tracking-tight text-[#FBF4E8]">
                SapaJogja
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#E9D8BF]/70">
              Sistem Informasi &amp; Rekomendasi Destinasi Wisata Kota Yogyakarta.
              Menghadirkan panduan pusaka budaya, desa wisata, dan destinasi
              alternatif yang terverifikasi.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E9D8BF]/45">
                Palet Batik
              </span>
              <span className="flex items-center gap-1.5">
                {PALETTE_ORDER.map((t) => (
                  <span
                    key={t}
                    title={TONES[t].label}
                    className="h-3 w-3 rounded-full ring-1 ring-white/25"
                    style={{ background: TONES[t].solid }}
                  />
                ))}
              </span>
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F3C77A]">
              Eksplorasi
            </h4>
            <ul className="space-y-2.5 text-sm text-[#E9D8BF]/80">
              {[
                { href: "/destinations", label: "Semua Destinasi" },
                { href: "/destinations?kind=tourism_village", label: "Desa Wisata" },
                { href: "/recommendations", label: "Rekomendasi Cerdas" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" strokeWidth={1.8} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F3C77A]">
              Layanan
            </h4>
            <ul className="space-y-2.5 text-sm text-[#E9D8BF]/80">
              {[
                { href: "/itineraries", label: "Rencana Perjalanan" },
                { href: "/login", label: "Masuk Portal" },
                { href: "/register", label: "Daftar Wisatawan" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" strokeWidth={1.8} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-[#E9D8BF]/45 sm:flex-row sm:items-center">
          <p>SapaJogja — Dinas Pariwisata Kota Yogyakarta</p>
          <p>Data destinasi terkurasi &amp; terbuka untuk publik</p>
        </div>
      </div>
    </footer>
  );
}
