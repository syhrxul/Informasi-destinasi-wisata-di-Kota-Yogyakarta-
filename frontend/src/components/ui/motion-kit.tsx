"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Bar progres scroll tipis di atas halaman. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.25 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-kunyit via-primary-glow to-primary"
    />
  );
}

/** Headline yang muncul kata per kata. Bungkus kata dengan *bintang* untuk aksen gradasi. */
export function SplitHeadline({
  text,
  className,
  delay = 0,
  accentClassName = "text-gilded italic",
}: {
  text: string;
  className?: string;
  delay?: number;
  accentClassName?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text.replaceAll("*", "")}>
      {words.map((raw, i) => {
        const accent = raw.startsWith("*") && raw.endsWith("*");
        const word = accent ? raw.slice(1, -1) : raw;
        return (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-top">
            <motion.span
              className={cn("inline-block", accent && accentClassName)}
              initial={reduce ? false : { y: "100%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.65, delay: delay + i * 0.05, ease: EASE }}
            >
              {word}
              {i < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        );
      })}
    </h1>
  );
}

/** Angka yang menghitung naik saat masuk viewport. */
export function CountUp({
  to,
  suffix = "",
  duration = 1.2,
  className,
}: {
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!inView || reduce) {
      setValue(to);
      return;
    }
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, duration, reduce]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {value.toLocaleString("id-ID")}
      {suffix}
    </span>
  );
}

/** Wrapper interaksi hover ringan (CSS-only, tanpa listener pointer berat). */
export function Magnetic({
  children,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  return (
    <div className={cn("inline-block transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0", className)}>
      {children}
    </div>
  );
}

/** Wrapper kartu dengan efek elevasi halus berbasis CSS (ringan 60fps). */
export function TiltCard({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        "relative transition-transform duration-300 ease-out hover:-translate-y-1",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Container yang memunculkan anak-anaknya bergiliran (tanpa filter blur berat). */
export function Stagger({
  children,
  className,
  delay = 0,
  gap = 0.06,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  gap?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: gap, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 16 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Judul section dengan nomor bab ala editorial + garis aksen. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  dark = false,
  align = "left",
  action,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  dark?: boolean;
  align?: "left" | "center";
  action?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "items-center text-center sm:flex-col sm:items-center"
      )}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease: EASE }}
        className={cn("max-w-2xl", align === "center" && "mx-auto")}
      >
        <p
          className={cn(
            "mb-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]",
            align === "center" && "justify-center",
            dark ? "text-[#E9D8BF]/70" : "text-primary"
          )}
        >
          <span className={cn("tabular-nums", dark ? "text-kunyit" : "text-primary")}>{index}</span>
          <span
            className={cn("h-px w-10", dark ? "bg-kunyit/60" : "bg-primary/50")}
          />
          {eyebrow}
        </p>
        <h2
          className={cn(
            "font-serif text-3xl font-medium leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem]",
            dark ? "text-[#FBF4E8]" : "text-[#1C1917]"
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn("mt-3 text-[15px] leading-relaxed", dark ? "text-[#E9D8BF]/70" : "text-[#6B655E]")}>
            {description}
          </p>
        )}
      </motion.div>
      {action}
    </div>
  );
}

/** Pembungkus ringan (tanpa scroll-listener parallax yang berat). */
export function Parallax({
  children,
  className,
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
