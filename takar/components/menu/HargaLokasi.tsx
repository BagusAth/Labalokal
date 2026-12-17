import { PembandingLokal } from "./PembandingLokal";
import { HargaPesanAntar } from "./HargaPesanAntar";
import { queryAppDb } from "@/lib/auth/context";
import { hitungHargaLokasi, type HargaWilayah } from "@/lib/calculations/harga-lokasi";
import { formatRupiah } from "@/lib/formatRupiah";
import { fetchBiDataRaw } from "@/lib/services/bi-ingest";
import type { DbMenuDetail } from "@/lib/services/menu-engine";
import { hariIniJakarta, tanggalIndonesia } from "@/lib/tanggal";

interface Wilayah {
  id: number;
  name: string;
  bi_province_id: number;
  bi_regency_id: number;
}

export async function HargaLokasi({ menu, regionId, pilihan, komisi }: {
  menu: DbMenuDetail;
  regionId: number;
  pilihan?: string;
  komisi?: number;
}) {
  const { rows: wilayah } = await queryAppDb<Wilayah>(
    "select id, name, bi_province_id, bi_regency_id from regions where level = 'regency' order by name",
  );
  const kota = wilayah.find((r) => r.id === Number(pilihan)) ?? wilayah.find((r) => r.id === regionId);
  if (!kota) return <p>Pilih kota warung di Pengaturan Warung untuk melihat saran harga lokal.</p>;

  const bahan = (menu.recipeRows ?? []).map((row) => ({
    id: row.bahan.id, nama: row.name, pasar: row.bahan.jenis === "pasar",
    jumlahPerPorsi: row.jumlahPerPorsi, hargaWarung: row.harga,
  }));
  const ids = bahan.filter((row) => row.pasar).map((row) => row.id);
  const akhir = hariIniJakarta();
  const awal = new Date(akhir + "T12:00:00Z");
  awal.setUTCDate(awal.getUTCDate() - 13);
  const mulai = awal.toISOString().slice(0, 10);
  const { rows } = await queryAppDb<{commodity_id: string; price: string; date: string}>(
    `select distinct on (commodity_id) commodity_id, price, date::text
     from prices
     where region_id = $1 and commodity_id = any($2::text[])
       and business_id is null and source = 'bi_hargapangan' and not is_filled
       and date between $3 and $4 and price > 0
     order by commodity_id, date desc`,
    [kota.id, ids, mulai, akhir],
  );
  const harga = new Map<string, HargaWilayah>(rows.map((r) =>
    [r.commodity_id, { harga: Number(r.price), tanggal: r.date }]));
  let gagal = false;
  if (pilihan === String(kota.id) && ids.some((id) => !harga.has(id))) {
    try {
      const data = await fetchBiDataRaw(new Date(mulai + "T12:00:00"), new Date(akhir + "T12:00:00"), kota.bi_province_id, kota.bi_regency_id);
      for (const id of ids) {
        const terbaru = Object.entries(data[id] ?? {})
          .filter(([date, value]) => date >= mulai && date <= akhir && Number.isFinite(value) && value > 0)
          .sort(([a], [b]) => b.localeCompare(a))[0];
        if (terbaru && terbaru[0] >= (harga.get(id)?.tanggal ?? "")) {
          harga.set(id, { harga: terbaru[1], tanggal: terbaru[0] });
        }
      }
    } catch {
      gagal = true;
    }
  }

  const hasil = hitungHargaLokasi(bahan, harga, menu.fixedCosts.reduce((sum, row) => sum + row.amount, 0));
  return (
    <>
    <section id="harga-lokal" aria-labelledby="judul-harga-lokal" className="scroll-mt-20 bg-white p-5 brutal-card sm:p-7">
      <h2 id="judul-harga-lokal" className="font-heading text-2xl font-extrabold">Harga jual per kota</h2>
      <form id="pilih-wilayah" action={`/dashboard/menu/${menu.id}#harga-lokal`} className="my-5 flex flex-wrap items-end gap-3">
        {hasil.modal === null && <input type="hidden" name="komisi" value={komisi ?? 20}/>}
        <label className="min-w-0 flex-1 font-heading text-sm font-bold">
          Kota atau kabupaten
          <select key={kota.id} defaultValue={kota.id} name="wilayah" className="mt-1 block w-full bg-cream p-3 brutal-border-2">
            {wilayah.map((r) => <option key={r.id} value={r.id}>{r.name}{r.id === regionId ? " (warungmu)" : ""}</option>)}
          </select>
        </label>
        <button className="action-primary">Hitung harga</button>
      </form>
      <div className="border-l-4 border-accent-green bg-cream px-4 py-4">
        <h3 className="font-heading font-bold">Saran untuk {kota.name}</h3>
        {hasil.hargaJual !== null && hasil.modal !== null ? (
          <>
            <HargaPesanAntar hargaSekarang={menu.sellPrice} menuId={menu.id} awal={komisi} modal={hasil.modal} hargaLangsung={hasil.hargaJual} />
            <p className="text-sm">Modal {formatRupiah(hasil.modal)} per porsi, target sisa setelah modal dan komisi minimal {hasil.targetPersen}% dari harga jual. Harga dibulatkan ke atas per Rp 500.</p>
            <p className="mt-2 text-xs">PIHPS · {hasil.jumlahPasar} bahan pasar · pengamatan tertua {tanggalIndonesia(hasil.tanggalTerlama)}.</p>
          </>
        ) : (
          <p className="mt-1 text-sm">{gagal && "PIHPS belum dapat dihubungi. "}
            {hasil.kurang.length > 0 ? `Belum cukup data harga untuk ${hasil.kurang.join(", ")}.` :
              "Tambahkan bahan pasar PIHPS ke resep agar harga bisa dibandingkan antarwilayah."}</p>
        )}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink/70">Harga bahan pasar berasal dari <a className="font-semibold underline" href="https://www.bi.go.id/hargapangan/">PIHPS Bank Indonesia</a> selama 14 hari terakhir. Bahan pribadi dan biaya tambahan mengikuti catatan warungmu. Harga jual menu tetap sama sampai kamu mengubahnya.</p>
    </section>
    <PembandingLokal key={kota.id} kota={kota.name} menu={menu.name} />
    </>
  );
}
