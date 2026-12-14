import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  href?: string;
  className?: string;
}

export function JogloPinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 text-primary", className)}
      aria-hidden="true"
    >
      {/* Atap Joglo */}
      <path
        d="M16 4L12.5 9.5L6 13.5H26L19.5 9.5L16 4Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Pin Lokasi */}
      <path
        d="M8.5 13.5V17.5C8.5 22.5 16 28 16 28C16 28 23.5 22.5 23.5 17.5V13.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lengkungan Gerbang Terbuka */}
      <path
        d="M13 21V17.5C13 15.8431 14.3431 14.5 16 14.5C17.6569 14.5 19 15.8431 19 17.5V21"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  size = "md",
  showWordmark = true,
  href = "/",
  className,
}: LogoProps) {
  const iconSize =
    size === "sm" ? "w-6 h-6" : size === "lg" ? "w-8 h-8" : "w-7 h-7";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";
  const gap = size === "sm" ? "gap-2" : "gap-2.5";

  const content = (
    <span className={cn("inline-flex items-center", gap, className)}>
      <JogloPinIcon className={iconSize} />
      {showWordmark && (
        <span
          className={cn(
            "font-serif font-semibold tracking-tight text-[#1C1917]",
            textSize
          )}
        >
          JogjaLoka
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
