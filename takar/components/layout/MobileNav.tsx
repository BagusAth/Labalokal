"use client";

import {
  House,
  BookOpen,
  Utensils,
  SlidersHorizontal,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const links = [
  ["Beranda", "/dashboard", House],
  ["Buku kas", "/dashboard/kas", BookOpen],
  ["Menu", "/dashboard/menu", Utensils],
  ["Coba Harga", "/dashboard/simulator", SlidersHorizontal],
  ["Setelan", "/dashboard/pengaturan", Settings],
] as const;
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-50 flex border-t border-ink/15 bg-white px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] md:hidden"
    >
      {links.map(([label, href, Icon]) => {
        const active =
          href === "/dashboard"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            data-tour={
              href === "/dashboard/pengaturan" ? "nav-settings" : undefined
            }
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-md px-1 text-center text-[11px] font-semibold ${active ? "bg-accent-green/10 text-accent-green" : ""}`}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
