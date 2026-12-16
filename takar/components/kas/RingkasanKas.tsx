import Link from "next/link";
import { getLedger } from "@/lib/kas/data";
import { entryAmounts } from "@/lib/kas/ledger";
import { formatRupiah } from "@/lib/formatRupiah";
import { tanggalIndonesia } from "@/lib/tanggal";

export async function RingkasanKas() {
  const { rows, since, today } = await getLedger();
  const totals = { gross: 0, fees: 0, margin: 0, expense: 0, cash: 0 };
  const daily = new Map<string, number>();
  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date(today + "T12:00:00Z");
    day.setUTCDate(day.getUTCDate() - offset);
    daily.set(day.toISOString().slice(0, 10), 0);
  }
  for (const row of rows) {
    const amount = entryAmounts(row);
    if (daily.has(row.date))
      daily.set(row.date, daily.get(row.date)! + amount.cash);
    for (const k of Object.keys(totals) as (keyof typeof totals)[])
      totals[k] += amount[k];
  }
  return (
    <section className="brutal-card bg-white p-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold">Kas warung</h2>
          <p className="text-sm">
            {tanggalIndonesia(since)} – {tanggalIndonesia(today)} ·{" "}
            {rows.length} transaksi
          </p>
        </div>
        <Link className="underline font-bold" href="/dashboard/kas">
          Buka buku kas
        </Link>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {(
          [
            ["Omzet", "gross"],
            ["Komisi", "fees"],
            ["Sisa setelah HPP dan komisi", "margin"],
            ["Pengeluaran", "expense"],
            ["Arus kas bersih", "cash"],
          ] as const
        ).map(([label, key]) => (
          <div key={key}>
            <dt className="text-xs">{label}</dt>
            <dd className="font-mono font-bold">{formatRupiah(totals[key])}</dd>
          </div>
        ))}
      </dl>
      {rows.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer font-bold">
            Arus kas harian · 7 hari
          </summary>
          <dl className="mt-2 grid gap-1">
            {Array.from(daily, ([day, net]) => (
              <div key={day} className="flex justify-between border-b py-1">
                <dt>{tanggalIndonesia(day)}</dt>
                <dd>{formatRupiah(net)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}
