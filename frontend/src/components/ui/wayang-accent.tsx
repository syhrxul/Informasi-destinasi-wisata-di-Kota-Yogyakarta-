import React from "react";
import { cn } from "@/lib/utils";

export type WayangCharacter = "arjuna" | "semar" | "gunungan";

const WAYANG_SRC: Record<WayangCharacter, string> = {
  arjuna: "/images/wayang-arjuna.jpg",
  semar: "/images/wayang-semar.jpg",
  gunungan: "/images/wayang-gunungan.jpg",
};

/**
 * Siluet Wayang Kulit tatahan asli Yogyakarta (Arjuna, Semar, Gunungan).
 * Latar putih murni (#FFFFFF) lenyap sempurna lewat mix-blend-multiply di permukaan terang,
 * dan berubah menjadi siluet ukiran emas lembut di permukaan gelap lewat invert + screen.
 */
export function WayangFigure({
  figure = "gunungan",
  tone = "paper",
  flip = false,
  className,
}: {
  figure?: WayangCharacter;
  tone?: "paper" | "dark";
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute select-none overflow-hidden",
        className
      )}
    >
      <img
        src={WAYANG_SRC[figure]}
        alt=""
        loading="lazy"
        className={cn(
          "h-full w-full object-contain",
          flip && "-scale-x-100",
          tone === "paper"
            ? "contrast-125 opacity-[0.11] mix-blend-multiply"
            : "invert sepia-[0.8] saturate-[1.85] opacity-[0.16] mix-blend-screen"
        )}
      />
    </div>
  );
}

/**
 * Tekstur kain Batik Yogyakarta halus (Parang Rusak / Truntum / Kawung)
 * untuk menghilangkan kesan polos pada bidang batu hangat (#F2EEE6) & kapur gading (#FAF8F4).
 */
export function BatikBandTexture({
  pattern = "parang",
  tone = "stone",
  className,
}: {
  pattern?: "parang" | "truntum" | "kawung";
  tone?: "stone" | "ivory" | "dark";
  className?: string;
}) {
  const patternClass =
    pattern === "truntum"
      ? "batik-truntum"
      : pattern === "kawung"
      ? "batik-kawung"
      : "batik-parang";

  const colorOpacity =
    tone === "dark"
      ? "text-[#F2CB7F] opacity-[0.06]"
      : tone === "ivory"
      ? "text-[#9A3412] opacity-[0.045]"
      : "text-[#7C2D12] opacity-[0.068]";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
      style={{
        WebkitMaskImage:
          "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.85) 100%)",
        maskImage:
          "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.85) 100%)",
      }}
    >
      <div className={cn("absolute inset-0", patternClass, colorOpacity)} />
    </div>
  );
}

/**
 * Lis pinggiran motif Batik Ceplok/Tumpal Yogyakarta tipis untuk pembatas antar-bagian.
 */
export function BatikSectionDivider({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative w-full overflow-hidden", className)}
    >
      <div className="batik-tumpal-strip h-[10px] w-full text-[#9A3412]/32" />
    </div>
  );
}

/**
 * Alias kompatibilitas untuk halaman lain yang memanggil WayangPaperShadow / WayangKelirBackdrop.
 */
export function WayangPaperShadow({
  figure = "gunungan",
  position = "right",
  className,
}: {
  figure?: WayangCharacter;
  position?: "right" | "left" | "bottom-right";
  className?: string;
}) {
  const pos =
    position === "left"
      ? "-left-6 bottom-0 h-[300px] w-[240px]"
      : position === "bottom-right"
      ? "-bottom-4 right-2 h-[300px] w-[240px]"
      : "-bottom-4 right-2 h-[280px] w-[230px]";

  return (
    <WayangFigure
      figure={figure}
      tone="paper"
      className={cn(pos, className)}
    />
  );
}

export function WayangKelirBackdrop({
  figure = "gunungan",
  className,
}: {
  variant?: "dalang" | "gunungan";
  figure?: WayangCharacter;
  className?: string;
}) {
  return (
    <WayangFigure
      figure={figure}
      tone="dark"
      className={cn(
        "-bottom-3 right-3 h-[300px] w-[240px]",
        className
      )}
    />
  );
}
