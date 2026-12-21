"use client";

import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { PaletteSwitcher } from "@/components/palette-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/auth-provider";
import { api, getDefaultRouteForRole, getRoleLabel, type Destination } from "@/lib/api";
import { cn, formatShortAddress } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/destinations", label: "Destinasi" },
  { href: "/recommendations", label: "Rekomendasi" },
  { href: "/itineraries", label: "Itinerary" },
];

const SPRING = { type: "spring", stiffness: 360, damping: 32, mass: 0.7 } as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const reduce = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Destination[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled((prev) => (prev ? y > 12 : y > 36));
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
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.destinations.list({ q: trimmed || undefined, limit: 6 });
        setResults(res.items);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(
      query.trim()
        ? `/destinations?q=${encodeURIComponent(query.trim())}`
        : "/destinations"
    );
  };

  const workspaceHref =
    user && user.role !== "tourist" ? getDefaultRouteForRole(user.role) : null;

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full pointer-events-none">
        {/* Latar full-width saat di paling atas — cross-fade opacity saja (0 reflow) */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 border-b border-[#E7E5E0]/80 bg-[#FAF9F6]/96 transition-opacity duration-300 ease-out",
            scrolled ? "opacity-0" : "opacity-100"
          )}
        />

        {/* Container lebar tetap — hanya animasi GPU transform (translate-y), 0 reflow */}
        <div
          className={cn(
            "relative mx-auto h-full max-w-7xl px-3 sm:px-6 lg:px-8 pointer-events-auto transition-transform duration-300 ease-out will-change-transform",
            scrolled ? "translate-y-2.5" : "translate-y-0"
          )}
        >
          <div className="relative h-full">
            {/* Latar floating pill saat di-scroll — pure GPU opacity cross-fade */}
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 rounded-2xl border border-[#E7E5E0]/90 bg-[#FAF9F6]/95 shadow-[0_12px_32px_-14px_rgba(28,25,23,0.18)] backdrop-blur-sm transition-opacity duration-300 ease-out",
                scrolled ? "opacity-100" : "opacity-0"
              )}
            />

            <div className="relative flex h-full items-center justify-between gap-4 px-3 sm:px-5">
              <div className="flex items-center gap-6 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]">
                <Logo size="md" />
              </div>

              <nav
                className="hidden md:flex items-center gap-0.5 rounded-full border border-[#E7E5E0]/90 bg-white/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
                aria-label="Navigasi utama"
                onMouseLeave={() => setHoveredHref(null)}
              >
                {NAV_LINKS.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const isHovered = hoveredHref === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onMouseEnter={() => setHoveredHref(item.href)}
                      className={cn(
                        "relative z-10 rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                        active
                          ? "text-primary"
                          : "text-[#57524C] hover:text-[#1C1917]"
                      )}
                    >
                      {isHovered && !active && !reduce && (
                        <motion.span
                          layoutId="nav-hover-pill"
                          transition={SPRING}
                          className="absolute inset-0 -z-20 rounded-full bg-[#F2EFE9]/90"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={SPRING}
                          className="absolute inset-0 -z-10 rounded-full bg-primary-soft ring-1 ring-primary/20 shadow-[0_2px_10px_-4px_rgba(154,52,18,0.28)]"
                        />
                      )}
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2">
                <PaletteSwitcher />

                <motion.button
                  type="button"
                  whileHover={reduce ? undefined : { y: -1 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  onClick={() => setSearchOpen(true)}
                  className="hidden lg:inline-flex h-10 shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-[#E7E5E0] bg-white px-3.5 text-sm text-[#57524C] transition-colors hover:border-primary/40 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
                >
                  <Search className="h-4 w-4" strokeWidth={1.6} />
                  <span>Cari destinasi...</span>
                  <kbd className="ml-1 rounded-full border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#78716C]">
                    Ctrl+K
                  </kbd>
                </motion.button>

                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E5E0] bg-white text-[#57524C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
                  aria-label="Cari destinasi"
                >
                  <Search className="h-4 w-4" strokeWidth={1.6} />
                </button>

                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-10 gap-2 rounded-full px-3.5">
                        <User className="h-4 w-4 text-primary" strokeWidth={1.6} />
                        <span className="max-w-[120px] truncate">{user.fullName}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>
                        <p className="text-sm font-medium text-[#1C1917]">{user.fullName}</p>
                        <p className="text-xs text-[#6B655E]">{getRoleLabel(user.role)}</p>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {workspaceHref && (
                        <DropdownMenuItem onClick={() => router.push(workspaceHref)}>
                          <LayoutDashboard className="h-4 w-4 text-[#6B655E]" strokeWidth={1.6} />
                          <span>Buka Workspace</span>
                        </DropdownMenuItem>
                      )}
                      {user.role === "tourist" && (
                        <DropdownMenuItem onClick={() => router.push("/itineraries")}>
                          <MapPin className="h-4 w-4 text-[#6B655E]" strokeWidth={1.6} />
                          <span>Rencana Perjalanan</span>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-[#B91C1C] focus:bg-[#FEF2F2]"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={1.6} />
                        <span>Keluar</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <motion.div whileHover={reduce ? undefined : { y: -1 }} whileTap={reduce ? undefined : { scale: 0.97 }}>
                    <Button asChild size="sm" className="h-10 rounded-full px-5">
                      <Link href="/login">Masuk</Link>
                    </Button>
                  </motion.div>
                )}

                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-[#E7E5E0] bg-white text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  aria-label="Menu navigasi"
                  aria-expanded={mobileOpen}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {mobileOpen ? (
                      <motion.span
                        key="close"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.16 }}
                      >
                        <X className="h-4 w-4" strokeWidth={1.8} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="menu"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.16 }}
                      >
                        <Menu className="h-4 w-4" strokeWidth={1.8} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {mobileOpen && (
                <motion.div
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden border-t border-[#E7E5E0] bg-white/95 md:hidden rounded-b-2xl"
                >
                  <nav className="flex flex-col gap-1 px-4 py-3" aria-label="Navigasi seluler">
                    {NAV_LINKS.map((item, i) => {
                      const active =
                        item.href === "/"
                          ? pathname === "/"
                          : pathname.startsWith(item.href);
                      return (
                        <motion.div
                          key={item.href}
                          initial={reduce ? false : { opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.04 }}
                        >
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                              active
                                ? "bg-primary-soft text-primary"
                                : "text-[#57524C] hover:bg-[#F2EFE9]"
                            )}
                          >
                            {item.label}
                          </Link>
                        </motion.div>
                      );
                    })}
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Cari Destinasi Yogyakarta</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSearchSubmit} className="border-b border-[#E7E5E0] py-3 pl-3 pr-12">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-[#6B655E] ml-1 shrink-0" strokeWidth={1.6} />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari cagar budaya, desa wisata, atau alamat..."
                className="border-0 focus-visible:ring-0 px-1"
                autoFocus
              />
              <Button type="submit" size="sm">
                Cari
              </Button>
            </div>
          </form>
          <div className="max-h-80 overflow-y-auto p-2">
            {searching ? (
              <p className="px-3 py-6 text-center text-sm text-[#6B655E]">
                Mencari destinasi...
              </p>
            ) : results.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-[#6B655E]">
                Tidak ada destinasi yang cocok.
              </p>
            ) : (
              <ul className="space-y-1">
                {results.map((dest) => (
                  <li key={dest.id}>
                    <Link
                      href={`/destinations/${dest.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-[#F2EFE9] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1C1917] truncate">
                          {dest.name}
                        </p>
                        <p className="text-xs text-[#6B655E] truncate">
                          {formatShortAddress(dest.address)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#9C948B] shrink-0" strokeWidth={1.6} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
