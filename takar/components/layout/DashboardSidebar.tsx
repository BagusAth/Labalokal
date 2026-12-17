"use client";

import Image from "next/image";
import {
  House,
  BookOpen,
  Store,
  Utensils,
  CirclePlus,
  ReceiptText,
  SlidersHorizontal,
  Settings,
  MapPin,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["Beranda", "/dashboard", House],
  ["Buku kas", "/dashboard/kas", BookOpen],
  ["Etalase", "/dashboard/etalase", Store],
  ["Daftar Menu", "/dashboard/menu", Utensils],
  ["Tambah Menu", "/dashboard/menu/tambah", CirclePlus],
  ["Catat Nota Belanja", "/dashboard/belanja", ReceiptText],
  ["Coba Perubahan Harga", "/dashboard/simulator", SlidersHorizontal],
  ["Pengaturan Warung", "/dashboard/pengaturan", Settings],
] as const;

function isActiveRoute(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  if (href === "/dashboard/menu")
    return (
      pathname === href ||
      (pathname.startsWith(`${href}/`) && pathname !== "/dashboard/menu/tambah")
    );
  return pathname === href;
}

interface DashboardSidebarProps {
  businessName?: string;
  regionName?: string;
  criticalCount?: number;
  menuCount?: number;
  lastSyncText?: string;
  priceDateText?: string | null;
  priceStale?: boolean;
}

export function DashboardSidebar({
  businessName = "Warung Bu Sri",
  regionName = "Kota Semarang",
  criticalCount = 1,
  menuCount = 6,
  lastSyncText = "Hari ini",
  priceDateText,
  priceStale = false,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col overflow-y-auto border-r border-ink/15 bg-white px-4 py-6 md:flex lg:w-64">
      <Link href="/dashboard" className="mb-7 block px-3 py-2">
        <Image
          width={914}
          height={180}
          src="/logo.png"
          alt="LabaLokal"
          className="h-auto w-36"
        />
      </Link>
      <nav className="grid gap-1" aria-label="Navigasi utama">
        {links.map(([label, href, Icon]) => {
          const active = isActiveRoute(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              prefetch={false}
              data-tour={
                href === "/dashboard/pengaturan" ? "nav-settings" : undefined
              }
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${active ? "bg-accent-green text-white" : "text-ink/80 hover:bg-cream"}`}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              {label}
              {label === "Beranda" && criticalCount > 0 && (
                <span className="ms-auto rounded bg-warning-yellow px-1.5 text-xs text-ink">
                  {criticalCount}
                </span>
              )}
              {label === "Daftar Menu" && (
                <span className="ms-auto tabular-nums">{menuCount}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-8">
        <div className="rounded-lg bg-cream p-4">
          <p className="break-words font-heading font-bold">{businessName}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm">
            <MapPin size={15} aria-hidden="true" />
            {regionName}
          </p>
          <div className="mt-3 border-t border-ink/15 pt-3 text-xs leading-relaxed text-ink/70">
            Harga pasar {priceDateText ?? "belum tersedia"}
            {priceStale && " · perlu diperbarui"}
            <br />
            Diperbarui {lastSyncText}
          </div>
        </div>
      </div>
    </aside>
  );
}
