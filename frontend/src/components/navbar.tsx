"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { motion } from "motion/react";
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

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Destination[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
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
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-all duration-300 backdrop-blur-md",
          scrolled
            ? "border-[#E7E5E0] bg-[#FAF9F6]/90 shadow-[0_8px_30px_-18px_rgba(28,25,23,0.18)]"
            : "border-[#E7E5E0]/80 bg-[#FAF9F6]/95"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Logo size="md" />
          </div>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-[#E7E5E0]/80 bg-white/70 p-1" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "text-primary"
                      : "text-[#6B655E] hover:text-[#1C1917]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary-soft ring-1 ring-primary/15"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <PaletteSwitcher />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#E7E5E0] bg-white px-3.5 py-1.5 text-sm text-[#6B655E] transition-colors hover:border-primary/40 hover:text-[#1C1917] cursor-pointer"
            >
              <Search className="h-4 w-4" strokeWidth={1.6} />
              <span>Cari destinasi...</span>
              <kbd className="ml-1.5 rounded-full border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#9C948B]">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex sm:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E7E5E0] bg-white text-[#6B655E]"
              aria-label="Cari destinasi"
            >
              <Search className="h-4 w-4" strokeWidth={1.6} />
            </button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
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
              <Button asChild size="sm">
                <Link href="/login">Masuk</Link>
              </Button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E7E5E0] bg-white text-[#1C1917]"
              aria-label="Menu navigasi"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#E7E5E0] bg-white px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium",
                      active
                        ? "bg-primary-soft text-primary"
                        : "text-[#6B655E] hover:bg-[#F2EFE9]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Cari Destinasi Yogyakarta</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSearchSubmit} className="border-b border-[#E7E5E0] p-3">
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
