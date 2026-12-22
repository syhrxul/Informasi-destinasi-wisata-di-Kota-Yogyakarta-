import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/auth-provider";
import { ItineraryTrackerProvider } from "@/components/itinerary-tracker";
import { paletteInitScript } from "@/lib/palette";
import { ScrollProgress } from "@/components/ui/motion-kit";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-newsreader",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "SapaJogja — Sistem Informasi & Rekomendasi Destinasi Wisata Kota Yogyakarta",
  description:
    "Temukan cagar budaya, desa wisata, hingga destinasi alternatif terverifikasi di Kota Yogyakarta dan susun rencana perjalanan Anda.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
      </head>
      <body className="min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none"
        >
          Lewati ke konten utama
        </a>
        <ScrollProgress />
        <AuthProvider>
          <ItineraryTrackerProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#FFFFFF",
                  color: "#1C1917",
                  border: "1px solid #E7E5E0",
                },
              }}
            />
          </ItineraryTrackerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
