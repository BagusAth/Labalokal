import { calculateDynamicMenus } from "@/lib/services/menu-engine";
import { ambilAlert } from "@/lib/services/alerts";
import Link from "next/link";
import { RingkasanKas } from "@/components/kas/RingkasanKas";
import { DashboardHome } from "@/components/dashboard/DashboardHome";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [{ menus, latestDate }, alerts] = await Promise.all([
    calculateDynamicMenus(),
    ambilAlert(),
  ]);
  return (
    <div className="space-y-5"><RingkasanKas/><Link className="block font-bold underline" href="/dashboard/etalase">Kelola etalase WhatsApp</Link>
    <DashboardHome
      menus={menus}
      latestDate={latestDate}
      alerts={alerts}
    /></div>
  );
}
