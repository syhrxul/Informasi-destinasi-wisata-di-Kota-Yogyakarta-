import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light";
  showWordmark?: boolean;
  href?: string;
  className?: string;
  wordmarkClassName?: string;
}

/**
 * Ikon SapaJogja: Siluet Tugu Yogyakarta (Tugu Pal Putih).
 */
export function TuguJogjaIcon({
  className,
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  const gold = light ? "#F2CB7F" : "#D9A441";
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "shrink-0",
        light ? "text-[#FAF8F4]" : "text-[#9A3412]",
        className
      )}
      aria-hidden="true"
    >
      {/* Mustaka / puncak runcing emas Tugu Jogja */}
      <path
        d="M18 3L19.4 8.2H16.6L18 3Z"
        fill={gold}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Mahkota / kepala Tugu bertingkat */}
      <path
        d="M13.8 9.2H22.2M14.6 11.2H21.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Badan tugu meruncing */}
      <path
        d="M15.6 11.4L14.5 24.5H21.5L20.4 11.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Ornamen garis tengah Tugu */}
      <path
        d="M18 14V21.5"
        stroke={gold}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Umpak / landasan bertingkat Tugu */}
      <path
        d="M11.5 24.8H24.5M9.2 28H26.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Dasar lengkung sumbu */}
      <path
        d="M13 31.2C14.6 32.1 16.3 32.5 18 32.5C19.7 32.5 21.4 32.1 23 31.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/** Alias kompatibilitas untuk komponen lama yang mengimpor JogloPinIcon. */
export const JogloPinIcon = TuguJogjaIcon;

export function Logo({
  size = "md",
  variant = "default",
  showWordmark = true,
  href = "/",
  className,
  wordmarkClassName,
}: LogoProps) {
  const isLight = variant === "light";
  const iconSize =
    size === "sm" ? "w-6 h-6" : size === "lg" ? "w-9 h-9" : "w-7 h-7";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-[1.35rem]";
  const gap = size === "sm" ? "gap-2" : "gap-2.5";

  const content = (
    <span className={cn("inline-flex items-center", gap, className)}>
      <TuguJogjaIcon className={iconSize} light={isLight} />
      {showWordmark && (
        <span
          className={cn(
            "font-serif font-normal tracking-[-0.015em]",
            isLight ? "text-[#FAF8F4]" : "text-[#181614]",
            textSize,
            wordmarkClassName
          )}
        >
          SapaJogja
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/50 rounded-md"
    >
      {content}
    </Link>
  );
}
