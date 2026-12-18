import { tahapPanduan } from "@/lib/onboarding";
import { Store, ReceiptText } from "lucide-react";
import { RingkasanKas } from "@/components/kas/RingkasanKas";
import Link from "next/link";
import type { Menu } from "@/types/menu";
import { formatRupiah } from "@/lib/formatRupiah";
import { MenuCard } from "@/components/ui/MenuCard";
import { AlertInbox } from "@/components/dashboard/AlertInbox";
import type { AlertTampil } from "@/lib/services/alerts";
import { tanggalIndonesia } from "@/lib/tanggal";

interface DashboardHomeProps {
  guideStep: number | null;
  businessName: string;
  regionName: string;
  menus: Menu[];
  latestDate: string;
  alerts: AlertTampil[];
}

export function DashboardHome({
  guideStep,
  businessName,
  regionName,
  menus,
  latestDate,
  alerts,
}: DashboardHomeProps) {
  const activeMenus = menus.filter((menu) => menu.status !== "diistirahatkan");
  const activeCount = activeMenus.length;
  const criticalMenus = activeMenus.filter(
    (menu) => menu.status === "tipis" || menu.status === "rugi",
  );
  const avgProfit = Math.round(
    activeMenus.reduce((total, menu) => total + menu.profit, 0) /
      (activeMenus.length || 1),
  );

  const formattedDate = tanggalIndonesia(latestDate);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Beranda warung
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            {businessName} · {regionName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/etalase" className="action-secondary">
            <Store size={16} aria-hidden="true" />
            Kelola etalase
          </Link>
          <Link
            href="/dashboard/kas#catat-transaksi"
            className="action-primary"
          >
            <ReceiptText size={16} aria-hidden="true" />
            Catat transaksi
          </Link>
        </div>
      </header>
      {guideStep && <section aria-labelledby="lanjut-panduan" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent-green/30 bg-brand-tint p-5">
        <div>
          <p className="text-sm font-semibold text-brand-green">Panduan awal · Langkah {guideStep} dari {tahapPanduan.length}</p>
          <h2 id="lanjut-panduan" className="mt-1 font-heading text-xl font-bold">{tahapPanduan[guideStep - 1].judul}</h2>
        </div>
        <Link href="/dashboard/panduan" className="action-primary">{guideStep === 1 ? "Mulai panduan" : "Lanjutkan panduan"}</Link>
      </section>}
      <RingkasanKas showLink />
      <section
        data-tour="dashboard-summary"
        className="brutal-card bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-xl font-bold">Kesehatan menu</h2>
          <p className="text-xs text-ink/70">
            {latestDate
              ? `Harga pasar ${regionName} · ${formattedDate}`
              : "Harga pasar belum tersedia"}
          </p>
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <Metric label="Menu aktif" value={String(activeCount)} />
          <Metric
            label="Untung rata-rata per porsi"
            value={formatRupiah(avgProfit)}
          />
          <Metric
            label="Menu bermargin tipis atau rugi"
            value={String(criticalMenus.length)}
          />
        </dl>
      </section>
      <section data-tour="dashboard-alerts">
        <SectionTitle
          title="Peringatan warung"
          note={
            alerts.length > 0
              ? "Paling mendesak di atas · maksimal tiga sehari"
              : ""
          }
        />
        <AlertInbox alerts={alerts} />
      </section>

      <section data-tour="dashboard-menus">
        <SectionTitle
          title="Daftar menu"
          note="Perkiraan dampak uang mingguan terbesar ditampilkan lebih dulu."
          action={activeCount > 0 &&
            <Link
              href="/dashboard/menu/tambah"
              className="action-primary"
            >
              + Tambah Menu Baru
            </Link>
          }
        />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3 lg:grid-cols-2">
          {activeMenus.length > 0 ? (
            activeMenus.map((menu) => <MenuCard key={menu.id} menu={menu} />)
          ) : (
            <div className="col-span-full bg-white p-6 text-center brutal-card">
              <h3 className="font-heading text-xl font-extrabold">
                Belum ada menu yang dihitung
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-ink/70">
                Isi resep dan harga jual untuk melihat modal per porsi.
              </p>
              <Link
                href="/dashboard/menu/tambah"
                className="action-primary mt-4"
              >
                Tambah Menu Pertama
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 border-t border-ink/15 pt-3 sm:block">
      <dt className="text-sm text-ink/70">{label}</dt>
      <dd className="font-heading text-xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function SectionTitle({
  title,
  note,
  action,
}: {
  title: string;
  note: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
          {title}
        </h2>
        {note && <p className="text-xs text-ink/70 sm:text-sm">{note}</p>}
      </div>
      {action}
    </div>
  );
}
