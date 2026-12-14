import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-primary">
          <Compass className="h-6 w-6" strokeWidth={1.6} />
        </div>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Tautan yang Anda buka tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-6 flex gap-3">
          <Button asChild>
            <Link href="/destinations">Jelajahi Destinasi</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Ke Beranda</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
