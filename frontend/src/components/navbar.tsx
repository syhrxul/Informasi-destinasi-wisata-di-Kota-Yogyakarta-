"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Search,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  MapPin,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/auth-provider";
import { useItineraryTracker } from "@/components/itinerary-tracker";
import {
  api,
  getDefaultRouteForRole,
  getRoleLabel,
  type Destination,
} from "@/lib/api";
import {
  cn,
  formatIdr,
  formatShortAddress,
  resolveDestinationPhotos,
} from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/destinations", label: "Destinasi" },
  { href: "/recommendations", label: "Rekomendasi" },
  { href: "/itineraries", label: "Rencana Perjalanan" },
];

const QUICK_SEARCH_CATS = [
  { slug: "cagar-budaya", label: "Cagar Budaya" },
  { slug: "desa-wisata", label: "Desa Wisata" },
  { slug: "museum", label: "Museum" },
  { slug: "kuliner-heritage", label: "Kuliner & Pusaka" },
];

// Simpan posisi indikator tab aktif antar perpindahan halaman agar garis aktif meluncur mulus
let lastActiveBarRect: { left: number; width: number } | null = null;

export function Navbar({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { user, logout } = useAuth();
  const { savedIds } = useItineraryTracker();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [catalogCache, setCatalogCache] = useState<Destination[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Pengukuran posisi indikator garis aktif & sorotan hover untuk animasi geser halus
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [activeBarRect, setActiveBarRect] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const [initialBarRect] = useState<{ left: number; width: number } | null>(
    () => lastActiveBarRect
  );
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  const activeNavHref =
    NAV_LINKS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )?.href ?? null;

  const measureActiveBar = useCallback(() => {
    const navEl = navRef.current;
    if (!navEl || !activeNavHref) {
      setActiveBarRect(null);
      return;
    }
    const activeEl = linkRefs.current[activeNavHref];
    if (!activeEl) {
      setActiveBarRect(null);
      return;
    }
    const nextRect = {
      left: activeEl.offsetLeft + 10,
      width: Math.max(0, activeEl.offsetWidth - 20),
    };
    setActiveBarRect(nextRect);
    lastActiveBarRect = nextRect;
  }, [activeNavHref]);

  useLayoutEffect(() => {
    measureActiveBar();
  }, [measureActiveBar, savedIds.size]);

  useEffect(() => {
    window.addEventListener("resize", measureActiveBar);
    return () => window.removeEventListener("resize", measureActiveBar);
  }, [measureActiveBar]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape" && searchOpen) {
        e.preventDefault();
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  // Fokus otomatis ke input pencarian secara halus saat panel terbuka
  useEffect(() => {
    if (!searchOpen) {
      setActiveIdx(-1);
      return;
    }
    const id = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(id);
  }, [searchOpen]);

  // Muat seluruh katalog 1 kali saat panel pencarian dibuka agar filter berjalan instan 0ms tanpa jeda
  useEffect(() => {
    if (!searchOpen || catalogCache.length > 0) return;
    let cancelled = false;
    setLoadingCatalog(true);
    void api.destinations
      .list({ limit: 60 })
      .then((res) => {
        if (!cancelled) setCatalogCache(res.items);
      })
      .catch(() => {
        if (!cancelled) setCatalogCache([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCatalog(false);
      });
    return () => {
      cancelled = true;
    };
  }, [searchOpen, catalogCache.length]);

  const results = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return catalogCache.slice(0, 6);
    return catalogCache
      .filter((d) => {
        const hay = `${d.name} ${d.summary ?? ""} ${d.address ?? ""} ${d.slug}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 6);
  }, [catalogCache, query]);

  useEffect(() => {
    setActiveIdx(-1);
  }, [query]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIdx >= 0 && results[activeIdx]) {
      const picked = results[activeIdx];
      setSearchOpen(false);
      router.push(`/destinations/${picked.slug}`);
      return;
    }
    setSearchOpen(false);
    router.push(
      query.trim()
        ? `/destinations?q=${encodeURIComponent(query.trim())}`
        : "/destinations"
    );
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    }
  };

  const workspaceHref =
    user && user.role !== "tourist" ? getDefaultRouteForRole(user.role) : null;

  const isOverlay = transparent && !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={cn(
          "top-0 z-40 w-full transition-[background-color,border-color,color,box-shadow,backdrop-filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          transparent ? "fixed inset-x-0" : "sticky",
          isOverlay
            ? "border-b border-transparent bg-transparent text-[#FAF8F4]"
            : "border-b border-[#E6E0D6] bg-[#FAF8F4]/95 text-[#181614] shadow-[0_8px_26px_-16px_rgba(24,22,20,0.22)] backdrop-blur-md"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 transition-[height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8 lg:px-12",
            transparent && !scrolled ? "h-[78px]" : "h-[68px]"
          )}
        >
          <Logo size="md" variant={isOverlay ? "light" : "default"} />

          <nav
            ref={navRef}
            onMouseLeave={() => setHoveredHref(null)}
            className="relative hidden md:flex items-center gap-1.5"
            aria-label="Navigasi utama"
          >
            {/* Garis indikator halaman aktif yang meluncur mulus saat berpindah halaman */}
            {activeBarRect && (
              <motion.span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -bottom-1 h-[2.5px] rounded-full transition-colors duration-300",
                  isOverlay ? "bg-[#F2CB7F]" : "bg-[#9A3412]"
                )}
                initial={
                  reduce || !initialBarRect
                    ? { left: activeBarRect.left, width: activeBarRect.width }
                    : { left: initialBarRect.left, width: initialBarRect.width }
                }
                animate={{
                  left: activeBarRect.left,
                  width: activeBarRect.width,
                }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 340, damping: 30, mass: 0.75 }
                }
              />
            )}

            {NAV_LINKS.map((item) => {
              const active = item.href === activeNavHref;
              const isHovered = hoveredHref === item.href;
              const isItineraryLink = item.href === "/itineraries";
              const count = isItineraryLink ? savedIds.size : 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  ref={(el) => {
                    linkRefs.current[item.href] = el;
                  }}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onBlur={() => setHoveredHref(null)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/50",
                    isOverlay
                      ? active
                        ? "text-[#FAF8F4] font-semibold"
                        : "text-[#FAF8F4]/85 hover:text-[#FAF8F4]"
                      : active
                      ? "text-[#181614] font-semibold"
                      : "text-[#4A443E] hover:text-[#181614]"
                  )}
                >
                  {/* Pil sorotan lembut (layoutId) yang meluncur mulus antar tab saat hover */}
                  {isHovered && (
                    <motion.span
                      layoutId="navbar-hover-pill"
                      aria-hidden="true"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : {
                              layout: {
                                type: "spring",
                                stiffness: 380,
                                damping: 32,
                                mass: 0.7,
                              },
                              opacity: { duration: 0.16 },
                            }
                      }
                      className={cn(
                        "pointer-events-none absolute inset-0 -z-10 rounded-full",
                        isOverlay ? "bg-white/14" : "bg-[#EFEAE0]"
                      )}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  <AnimatePresence initial={false}>
                    {count > 0 && (
                      <motion.span
                        key={count}
                        initial={reduce ? false : { scale: 0.65, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.65, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 460, damping: 24 }}
                        className={cn(
                          "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                          isOverlay
                            ? "bg-[#FAF8F4] text-[#181614]"
                            : "bg-[#9A3412] text-[#FAF8F4]"
                        )}
                      >
                        {count}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Tombol Search Atas dengan animasi hover & klik halus tanpa lompat layout */}
            <motion.button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari destinasi (Ctrl+K)"
              title="Cari destinasi (Ctrl+K)"
              whileHover={reduce ? undefined : { scale: 1.06 }}
              whileTap={reduce ? undefined : { scale: 0.93 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className={cn(
                "group inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/50",
                isOverlay
                  ? "border border-white/20 bg-white/8 text-[#FAF8F4] hover:border-white/45 hover:bg-white/18"
                  : "border border-[#DFD8CC] bg-white text-[#3F3A34] shadow-2xs hover:border-[#9A3412]/50 hover:bg-[#FAF0E8] hover:text-[#9A3412]"
              )}
            >
              <Search
                className="h-[17px] w-[17px] transition-transform duration-300 ease-out group-hover:-rotate-12"
                strokeWidth={2}
              />
            </motion.button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/50",
                      isOverlay
                        ? "bg-[#FAF8F4] text-[#181614] hover:bg-white"
                        : "border border-[#DDD6C9] bg-white text-[#181614] hover:border-[#9A3412]/40"
                    )}
                  >
                    <User className="h-4 w-4 text-[#9A3412]" strokeWidth={1.8} />
                    <span className="max-w-[128px] truncate">{user.fullName}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <p className="text-sm font-semibold text-[#181614]">{user.fullName}</p>
                    <p className="text-xs text-[#5C564E]">{getRoleLabel(user.role)}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {workspaceHref && (
                    <DropdownMenuItem onClick={() => router.push(workspaceHref)}>
                      <LayoutDashboard className="h-4 w-4 text-[#5C564E]" strokeWidth={1.7} />
                      <span>Buka Ruang Kerja</span>
                    </DropdownMenuItem>
                  )}
                  {user.role === "tourist" && (
                    <DropdownMenuItem onClick={() => router.push("/itineraries")}>
                      <MapPin className="h-4 w-4 text-[#5C564E]" strokeWidth={1.7} />
                      <span>Rencana Perjalanan</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-[#B91C1C] focus:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.7} />
                    <span>Keluar</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/login"
                className={cn(
                  "inline-flex h-10 items-center justify-center rounded-full px-5 text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/50",
                  isOverlay
                    ? "bg-[#FAF8F4] text-[#181614] hover:bg-white"
                    : "bg-[#9A3412] text-[#FAF8F4] hover:bg-[#7C2D12] active:bg-[#5B1F0B]"
                )}
              >
                Masuk
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={cn(
                "inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer",
                isOverlay
                  ? "text-[#FAF8F4] hover:bg-white/12"
                  : "text-[#181614] hover:bg-[#F2EEE6]"
              )}
              aria-label="Menu navigasi"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.8} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>

        {/* Drawer Navigasi Seluler Halus */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.nav
              initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#E6E0D6] bg-[#FAF8F4] md:hidden"
              aria-label="Navigasi seluler"
            >
              <div className="flex flex-col gap-1 px-5 py-4">
                {NAV_LINKS.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const count = item.href === "/itineraries" ? savedIds.size : 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2 text-[15px] font-medium transition-colors",
                        active
                          ? "bg-[#9A3412] text-[#FAF8F4] font-bold"
                          : "text-[#181614] hover:bg-[#F2EEE6]"
                      )}
                    >
                      <span>{item.label}</span>
                      {count > 0 && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                            active
                              ? "bg-[#FAF8F4] text-[#9A3412]"
                              : "bg-[#9A3412] text-[#FAF8F4]"
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Panel Pencarian Cepat Smooth (AnimatePresence — bebas tabrakan tombol & bebas lompat) */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh] sm:pt-[12vh]"
            role="dialog"
            aria-modal="true"
            aria-label="Cari Destinasi Yogyakarta"
          >
            {/* Backdrop lembut */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-[#181614]/45 backdrop-blur-[2px]"
            />

            {/* Kartu Pencarian Mengambang Halus */}
            <motion.div
              initial={
                reduce
                  ? { opacity: 1 }
                  : { opacity: 0, y: -14, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : { opacity: 0, y: -10, scale: 0.98 }
              }
              transition={{
                duration: reduce ? 0 : 0.26,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[#DFD8CC] bg-white shadow-[0_28px_70px_-20px_rgba(24,22,20,0.42)]"
            >
              {/* Baris Input Pencarian — Flex Sejajar Bersih (tombol silang & cari terpisah tegas) */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 border-b border-[#EAE4D9] px-4 py-3"
              >
                {loadingCatalog ? (
                  <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-[#9A3412]" />
                ) : (
                  <Search
                    className="h-4.5 w-4.5 shrink-0 text-[#5C564E]"
                    strokeWidth={2}
                  />
                )}

                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Cari Taman Sari, Tugu, Kotagede, museum..."
                  className="min-w-0 flex-1 bg-transparent py-1 text-[15px] font-medium text-[#181614] placeholder:text-[#787168] focus:outline-none"
                />

                <AnimatePresence initial={false}>
                  {query && (
                    <motion.button
                      key="clear-query"
                      type="button"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => {
                        setQuery("");
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Bersihkan kata kunci"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#5C564E] transition-colors hover:bg-[#F2EEE6] hover:text-[#181614] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </motion.button>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  className="inline-flex h-9 shrink-0 items-center rounded-xl bg-[#9A3412] px-4 text-xs font-bold text-[#FAF8F4] transition-colors hover:bg-[#7C2D12] active:bg-[#5B1F0B] cursor-pointer"
                >
                  Cari
                </button>

                <span
                  aria-hidden="true"
                  className="h-5 w-px shrink-0 bg-[#DFD8CC]"
                />

                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Tutup pencarian"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#3F3A34] transition-colors hover:bg-[#F2EEE6] hover:text-[#181614] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </form>

              {/* Pintasan Kategori Cepat saat input kosong */}
              {!query.trim() && (
                <div className="flex flex-wrap items-center gap-1.5 border-b border-[#F2EEE6] bg-[#FAF8F4] px-4 py-2.5">
                  <span className="mr-1 text-[11px] font-bold text-[#5C564E]">
                    Kategori:
                  </span>
                  {QUICK_SEARCH_CATS.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/destinations?category=${encodeURIComponent(cat.slug)}`}
                      onClick={() => setSearchOpen(false)}
                      className="rounded-lg border border-[#DFD8CC] bg-white px-2.5 py-1 text-xs font-semibold text-[#181614] transition-colors hover:border-[#9A3412] hover:bg-[#9A3412] hover:text-[#FAF8F4]"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}

              {/* Daftar Hasil Pencarian Instan dengan Foto Mini Asli */}
              <div className="max-h-[340px] overflow-y-auto p-2">
                {loadingCatalog && results.length === 0 ? (
                  <p className="px-3 py-8 text-center text-sm font-medium text-[#5C564E]">
                    Mencari destinasi Yogyakarta...
                  </p>
                ) : results.length === 0 ? (
                  <p className="px-3 py-8 text-center text-sm font-medium text-[#5C564E]">
                    Tidak ada destinasi yang cocok dengan &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {results.map((dest, idx) => {
                      const thumb = resolveDestinationPhotos(
                        dest.photoUrls,
                        dest.slug
                      )[0];
                      const isHighlighted = idx === activeIdx;
                      return (
                        <li key={dest.id}>
                          <Link
                            href={`/destinations/${dest.slug}`}
                            onClick={() => setSearchOpen(false)}
                            onMouseEnter={() => setActiveIdx(idx)}
                            className={cn(
                              "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150",
                              isHighlighted
                                ? "bg-[#FAF0E8] text-[#181614]"
                                : "hover:bg-[#FAF8F4]"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-[#EFEAE0]">
                                {thumb ? (
                                  <img
                                    src={thumb}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-[#5C564E]">
                                    <MapPin className="h-4 w-4" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-[#181614]">
                                  {dest.name}
                                </p>
                                <p className="truncate text-xs font-medium text-[#3F3A34]">
                                  {formatShortAddress(dest.address)} &middot;{" "}
                                  <span className="font-bold text-[#9A3412] tabular-nums">
                                    {formatIdr(dest.ticketPriceIdr)}
                                  </span>
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              className={cn(
                                "h-4 w-4 shrink-0 transition-transform duration-200",
                                isHighlighted
                                  ? "translate-x-0.5 text-[#9A3412]"
                                  : "text-[#8A8278]"
                              )}
                              strokeWidth={2}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#F0ECE4] bg-[#FAF8F4] px-4 py-2 text-[11px] font-medium text-[#5C564E]">
                <span>Gunakan panah &uarr;&darr; untuk memilih &middot; Enter membuka</span>
                <span>Esc untuk menutup</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
