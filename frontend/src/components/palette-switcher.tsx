"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Palette } from "lucide-react";
import { PALETTE_ORDER, TONES, type Tone } from "@/lib/showcase";
import { PALETTE_STORAGE_KEY as STORAGE_KEY } from "@/lib/palette";
import { cn } from "@/lib/utils";

export function usePalette() {
  const [palette, setPaletteState] = useState<Tone>("sogan");

  useEffect(() => {
    const current = (document.documentElement.dataset.palette as Tone) || "sogan";
    setPaletteState(current);
  }, []);

  const setPalette = (next: Tone) => {
    const root = document.documentElement;
    root.classList.add("palette-switching");
    if (next === "sogan") delete root.dataset.palette;
    else root.dataset.palette = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    setPaletteState(next);
    window.setTimeout(() => root.classList.remove("palette-switching"), 500);
  };

  return { palette, setPalette };
}

export function PaletteSwitcher({ className }: { className?: string }) {
  const { palette, setPalette } = usePalette();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-palette-switcher]")) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div data-palette-switcher className={cn("relative z-50", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Ganti palet warna"
        aria-expanded={open}
        className="group inline-flex h-9 items-center gap-2 rounded-full border border-[#E7E5E0] bg-white px-2.5 text-[#6B655E] transition-colors hover:border-primary/40 hover:text-[#1C1917] cursor-pointer"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <motion.span
            key={palette}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(${PALETTE_ORDER.map((t) => TONES[t].solid).join(",")},${TONES.sogan.solid})`,
            }}
          />
          <span className="absolute inset-[3px] rounded-full bg-primary ring-2 ring-white" />
        </span>
        <Palette className="hidden h-4 w-4 lg:block" strokeWidth={1.6} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-11 z-[60] w-60 origin-top-right rounded-2xl border border-[#E7E5E0] bg-white/95 p-2 shadow-[0_18px_50px_rgba(28,25,23,.14)] backdrop-blur-md"
          >
            <p className="px-2.5 pb-2 pt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9C948B]">
              Palet Batik Nusantara
            </p>
            {PALETTE_ORDER.map((tone, i) => {
              const t = TONES[tone];
              const active = palette === tone;
              return (
                <motion.button
                  key={tone}
                  type="button"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.035 }}
                  onClick={() => setPalette(tone)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                    active ? "bg-[#F6F3EE]" : "hover:bg-[#FAF8F4]"
                  )}
                >
                  <span className="flex -space-x-1.5">
                    <span className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: t.solid }} />
                    <span className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: t.glow }} />
                    <span className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: t.soft }} />
                  </span>
                  <span className="flex-1 font-medium text-[#1C1917]">{t.label}</span>
                  {active && <Check className="h-4 w-4 text-primary" strokeWidth={2} />}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
