import { getLedger } from "@/lib/kas/data";
import { entryAmounts } from "@/lib/kas/ledger";
import { getDbMenus } from "@/lib/services/menu-engine";
import { formatRupiah } from "@/lib/formatRupiah";
import { tanggalIndonesia } from "@/lib/tanggal";
import { FormKas } from "@/components/kas/FormKas";
import { RingkasanKas } from "@/components/kas/RingkasanKas";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    menu?: string;
    harga?: string;
    komisi?: string;
    kanal?: string;
  }>;
}) {
  const [ledger, { menus }, q] = await Promise.all([
    getLedger(),
    getDbMenus(),
    searchParams,
  ]);
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold">Buku kas</h1>
      <RingkasanKas />
      <FormKas
        canParseNote={Boolean(process.env.GEMINI_API_KEY_NEXT?.trim() || process.env.GEMINI_API_KEY?.trim())}
        today={ledger.today}
        menus={menus
          .filter((m) => m.status !== "diistirahatkan")
          .map((m) => ({ id: m.id, name: m.name, price: m.price }))}
        initial={{
          menu: q.menu,
          harga: Number(q.harga) || 0,
          komisi: Number(q.komisi) || 0,
          antar: q.kanal === "antar",
        }}
      />
      <section className="brutal-card bg-white p-5">
        <h2 className="font-heading text-xl font-bold">
          Transaksi 30 hari terakhir
        </h2>
        {ledger.rows.length === 0 && (
          <p className="mt-2">
            Transaksi yang sudah diterima atau dibayar akan muncul di sini.
          </p>
        )}
        <ul>
          {ledger.rows.map((r) => (
            <li
              key={r.request_id}
              className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-b border-ink/10 py-3 last:border-0"
            >
              <div className="min-w-0">
                <strong className="break-words">{r.label}</strong>
                <p className="text-sm text-ink/70">
                  {tanggalIndonesia(r.date)} ·{" "}
                  {r.kind === "sale" ? r.channel : "pengeluaran"}
                </p>
                {r.kind === "sale" && (
                  <p className="text-xs text-ink/70">
                    {r.quantity} × {formatRupiah(r.price)} · komisi {r.fee}%
                  </p>
                )}
              </div>
              <p className="font-heading font-bold tabular-nums">
                {formatRupiah(entryAmounts(r).cash)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
