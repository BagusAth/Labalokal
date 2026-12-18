import { langkahAktifPanduan } from "@/lib/onboarding";
import { calculateDynamicMenus } from "@/lib/services/menu-engine";
import { ambilAlert } from "@/lib/services/alerts";
import { getDbBusinessProfile } from "@/lib/services/menu-engine";
import { DashboardHome } from "@/components/dashboard/DashboardHome";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const [{ menus, latestDate }, alerts, profile, query] = await Promise.all([
    calculateDynamicMenus(),
    ambilAlert(),
    getDbBusinessProfile(),
    searchParams,
  ]);
  return (
    <DashboardHome
      guideStep={query.tur === "4" || profile.onboarding_completed_at ? null : langkahAktifPanduan({
        tersimpan: profile.onboarding_step, jumlahMenu: Number(profile.active_menus_count), sudahSelesai: false,
      })}
      businessName={profile.name}
      regionName={profile.region_name}
      menus={menus}
      latestDate={latestDate}
      alerts={alerts}
    />
  );
}
