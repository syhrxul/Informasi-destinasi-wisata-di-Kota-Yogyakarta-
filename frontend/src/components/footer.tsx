import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import {
  BatikBandTexture,
  BatikSectionDivider,
  WayangFigure,
} from "@/components/ui/wayang-accent";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[#E6E0D6] bg-[#181614] text-[#FAF8F4]">
      {/* Lis batik tipis di batas atas footer + tekstur Truntum sangat halus */}
      <BatikSectionDivider className="absolute inset-x-0 top-0 opacity-75" />
      <BatikBandTexture pattern="truntum" tone="dark" />
      {/* Aksen siluet Gunungan Wayang emas asli di sisi kanan footer */}
      <WayangFigure
        figure="gunungan"
        tone="dark"
        className="-bottom-4 right-2 h-[290px] w-[230px]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Logo size="md" variant="light" />
            <p className="max-w-sm text-sm leading-relaxed text-[#FAF8F4]/72">
              Panduan informasi dan rekomendasi destinasi wisata Kota Yogyakarta —
              menghadirkan cagar budaya, desa wisata, museum, dan sudut tenang
              terverifikasi untuk perjalanan yang lebih bermakna.
            </p>
          </div>

          <div className="space-y-3.5 md:col-span-3 md:col-start-7">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F2CB7F]">
              Eksplorasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F4]/80">
              <li>
                <Link href="/destinations" className="transition-colors hover:text-white">
                  Semua Destinasi
                </Link>
              </li>
              <li>
                <Link
                  href="/destinations?category=cagar-budaya"
                  className="transition-colors hover:text-white"
                >
                  Cagar Budaya
                </Link>
              </li>
              <li>
                <Link
                  href="/destinations?kind=tourism_village"
                  className="transition-colors hover:text-white"
                >
                  Desa Wisata
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="transition-colors hover:text-white">
                  Rekomendasi Wisata
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3.5 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F2CB7F]">
              Perjalanan &amp; Portal
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F4]/80">
              <li>
                <Link href="/itineraries" className="transition-colors hover:text-white">
                  Rencana Perjalanan
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Masuk Akun
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-white">
                  Daftar Wisatawan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-white/12 pt-6 text-xs text-[#FAF8F4]/55 sm:flex-row sm:items-center">
          <p>SapaJogja — Sistem Informasi Destinasi Wisata Kota Yogyakarta</p>
          <p>Data katalog &amp; tarif tiket diperbarui dari basis data resmi</p>
        </div>
      </div>
    </footer>
  );
}
