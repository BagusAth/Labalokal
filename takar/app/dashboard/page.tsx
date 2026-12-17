import { calculateDynamicMenus } from "@/lib/services/menu-engine";
import { ambilAlert } from "@/lib/services/alerts";
import { getDbBusinessProfile } from "@/lib/services/menu-engine";
import { DashboardHome } from "@/components/dashboard/DashboardHome";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [{ menus, latestDate }, alerts, profile] = await Promise.all([
    calculateDynamicMenus(),
    ambilAlert(),
    getDbBusinessProfile(),
  ]);
  return (
    <DashboardHome
      guideAvailable={!profile.onboarding_completed_at}
      businessName={profile.name}
      regionName={profile.region_name}
      menus={menus}
      latestDate={latestDate}
      alerts={alerts}
    />
  );
}
