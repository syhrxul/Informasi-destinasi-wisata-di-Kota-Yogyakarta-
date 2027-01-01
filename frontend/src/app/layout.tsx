import type { Metadata } from "next";
import { Young_Serif, Red_Hat_Text } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/auth-provider";
import { ItineraryTrackerProvider } from "@/components/itinerary-tracker";
import "./globals.css";

const youngSerif = Young_Serif({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-young-serif",
  display: "swap",
});

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-red-hat-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SapaJogja — Panduan & Rekomendasi Destinasi Wisata Kota Yogyakarta",
  description:
    "Temukan cagar budaya, desa wisata, museum, dan sudut tenang terverifikasi di Kota Yogyakarta lengkap dengan tiket resmi, ulasan, peta, dan penyusun rute harian.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${youngSerif.variable} ${redHatText.variable}`}
    >
      <body className="min-h-screen bg-[#FAF8F4] text-[#181614] font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#9A3412] focus:px-4 py-2 focus:text-sm focus:font-semibold focus:text-[#FAF8F4] focus:shadow-lg focus:outline-none"
        >
          Lewati ke konten utama
        </a>
        <AuthProvider>
          <ItineraryTrackerProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#FFFFFF",
                  color: "#181614",
                  border: "1px solid #E6E0D6",
                  fontFamily: "var(--font-red-hat-text), sans-serif",
                },
              }}
            />
          </ItineraryTrackerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
