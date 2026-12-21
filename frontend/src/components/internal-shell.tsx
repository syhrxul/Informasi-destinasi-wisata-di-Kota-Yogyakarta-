"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ChevronRight,
  Compass,
  FileCheck2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ScrollText,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/auth-provider";
import { getRoleLabel, type UserRole } from "@/lib/api";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  roles: UserRole[];
}

const INTERNAL_NAV: NavItem[] = [
  {
    href: "/staff/destinations",
    label: "Destinasi Kelolaan",
    icon: MapPin,
    roles: ["tourism_officer", "system_admin"],
  },
  {
    href: "/management/change-requests",
    label: "Inbox Verifikasi",
    icon: FileCheck2,
    roles: ["destination_manager", "tourism_officer", "system_admin"],
  },
  {
    href: "/management/managers",
    label: "Penugasan Pengelola",
    icon: UserCheck,
    roles: ["tourism_officer", "system_admin"],
  },
  {
    href: "/admin",
    label: "Dashboard Admin",
    icon: LayoutDashboard,
    roles: ["tourism_head", "tourism_officer", "system_admin"],
  },
  {
    href: "/admin/users",
    label: "Manajemen Pengguna",
    icon: Users,
    roles: ["system_admin"],
  },
  {
    href: "/admin/audit-logs",
    label: "Log Audit",
    icon: ScrollText,
    roles: ["system_admin"],
  },
  {
    href: "/admin/maps",
    label: "Integrasi Peta",
    icon: KeyRound,
    roles: ["system_admin"],
  },
];

export function InternalShell({
  allowedRoles,
  breadcrumb,
  children,
}: {
  allowedRoles: UserRole[];
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#FAF9F6]">
        <div className="hidden w-60 border-r border-[#E7E5E0] p-5 lg:block">
          <Skeleton className="h-8 w-36 mb-8" />
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-8 space-y-6">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6">
        <div className="max-w-md w-full rounded-xl border border-[#E7E5E0] bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Activity className="h-6 w-6" strokeWidth={1.6} />
          </div>
          <h1 className="font-serif text-2xl font-medium text-[#1C1917]">
            Sesi Diperlukan
          </h1>
          <p className="text-sm text-[#6B655E]">
            Silakan masuk menggunakan akun internal Anda untuk mengakses halaman ini.
          </p>
          <Button onClick={() => router.push("/login")} className="w-full">
            Masuk ke Portal
          </Button>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6">
        <div className="max-w-md w-full rounded-xl border border-[#E7E5E0] bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.6} />
          </div>
          <h1 className="font-serif text-2xl font-medium text-[#1C1917]">
            Akses Ditolak (403)
          </h1>
          <p className="text-sm text-[#6B655E]">
            Peran Anda ({getRoleLabel(user.role)}) tidak memiliki izin untuk
            membuka halaman ini.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/")} className="flex-1">
              Ke Beranda
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const visibleNav = INTERNAL_NAV.filter((item) =>
    item.roles.includes(user.role)
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <Logo size="sm" />
        </div>

        <nav className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-[#6B655E] hover:bg-[#F2EFE9] hover:text-[#1C1917]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#E7E5E0] pt-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#6B655E] hover:bg-[#F2EFE9] hover:text-[#1C1917]"
        >
          <Compass className="h-4 w-4" strokeWidth={1.6} />
          Lihat Portal Publik
        </Link>

        <div className="rounded-lg border border-[#E7E5E0] bg-white px-3 py-2.5">
          <p className="text-xs font-semibold text-[#1C1917] truncate">
            {user.fullName}
          </p>
          <p className="text-[11px] text-[#6B655E]">{getRoleLabel(user.role)}</p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#E7E5E0] bg-[#FAF9F6] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1C1917]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#E7E5E0] bg-[#FAF9F6]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-[#6B655E]"
              aria-label="Tutup menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E7E5E0] bg-[#FAF9F6]/95 px-4 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#6B655E]">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="mr-1 rounded-md border border-[#E7E5E0] bg-white p-1.5 text-[#1C1917] lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span>Ruang Kerja</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-[#1C1917]">{breadcrumb}</span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
