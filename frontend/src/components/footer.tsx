import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export function Footer() {
  return (
    <footer className="border-t border-[#E7E5E0] bg-[#F2EFE9]/60 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6 space-y-3">
            <Logo size="md" />
            <p className="max-w-md text-sm leading-relaxed text-[#6B655E]">
              Sistem Informasi & Rekomendasi Destinasi Wisata Kota Yogyakarta.
              Menghadirkan panduan pusaka budaya, desa wisata, dan destinasi
              alternatif yang terverifikasi.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6B655E]">
              Eksplorasi
            </h4>
            <ul className="space-y-2 text-sm text-[#1C1917]">
              <li>
                <Link href="/destinations" className="hover:text-[#9A3412] transition-colors">
                  Semua Destinasi
                </Link>
              </li>
              <li>
                <Link
                  href="/destinations?kind=tourism_village"
                  className="hover:text-[#9A3412] transition-colors"
                >
                  Desa Wisata
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="hover:text-[#9A3412] transition-colors">
                  Rekomendasi Cerdas
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6B655E]">
              Layanan
            </h4>
            <ul className="space-y-2 text-sm text-[#1C1917]">
              <li>
                <Link href="/itineraries" className="hover:text-[#9A3412] transition-colors">
                  Rencana Perjalanan
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#9A3412] transition-colors">
                  Masuk Portal
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#9A3412] transition-colors">
                  Daftar Wisatawan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#E7E5E0] pt-6 text-xs text-[#9C948B] sm:flex-row sm:items-center">
          <p>JogjaLoka — Dinas Pariwisata Kota Yogyakarta</p>
          <p>Data destinasi terkurasi & terbuka untuk publik</p>
        </div>
      </div>
    </footer>
  );
}
