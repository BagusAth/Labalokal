"use client";

import { AnalisisKompetitor } from "./AnalisisKompetitor";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { cariKelompokMenu, daftarPembanding, kelompokMenu, tanggalCekDaftar, type KelompokMenu } from "@/lib/data/harga-pembanding";
import { formatRupiah } from "@/lib/formatRupiah";
import { tanggalIndonesia } from "@/lib/tanggal";

const PetaHarga = dynamic(() => import("./PetaHarga"), {
  ssr: false, loading: () => <div className="peta-harga grid place-items-center text-sm">Memuat peta…</div>,
});

export function PembandingLokal({ kota, menu, hargaAntar }: { kota: string; menu: string; hargaAntar?: number }) {
  const namaKota = kota.replace(/^Kota\s+/i, "").trim();
  const [kelompok, setKelompok] = useState<KelompokMenu | null>(() => cariKelompokMenu(menu));
  const [dipilih, pilih] = useState<string | null>(null);
  const cakupan = daftarPembanding.some((item) => item.kota === namaKota);
  const daftar = useMemo(() => daftarPembanding.filter((item) => item.kota === namaKota && item.kelompok === kelompok)
    .sort((a, b) => a.harga - b.harga), [kelompok, namaKota]);
  const pilihan = daftar.find((item) => item.sumber === dipilih);
  const pencarian = new URLSearchParams({ api: "1", query: (kelompok ?? menu) + " di " + kota + ", Indonesia" });

  return (
    <section id="peta-kompetitor" aria-labelledby="judul-pembanding" className="brutal-card min-w-0 bg-white p-5 sm:p-7">
      <h2 id="judul-pembanding" className="font-heading text-2xl font-bold">Peta harga kompetitor</h2>
      <p className="mt-1 text-sm text-ink/75">Harga menu pesan-antar di {kota}. Pilih warung untuk melihat menu dan sumber harganya.</p>
      {cakupan && <label className="mt-4 block text-sm font-semibold">Menu pembanding
        <select value={kelompok ?? ""} onChange={(e) => { setKelompok(e.target.value as KelompokMenu); pilih(null); }}
          className="brutal-border mt-1 block w-full bg-cream p-3 sm:max-w-xs">
          {!kelompok && <option value="">Pilih jenis menu</option>}
          {kelompokMenu.map((nama) => <option key={nama}>{nama}</option>)}
        </select>
      </label>}
      {daftar.length > 0 ? <>
        <div className="my-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <strong className="font-heading text-xl text-brand-green">{formatRupiah(daftar[0].harga)} – {formatRupiah(daftar[daftar.length - 1].harga)}</strong>
          <span className="text-sm">{daftar.length} warung · per porsi</span>
        </div>
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
          <div className="min-w-0">
            <PetaHarga key={namaKota + kelompok} daftar={daftar} dipilih={dipilih} pilih={pilih} />
            <p aria-live="polite" className="mt-2 text-sm font-semibold">{pilihan && pilihan.warung + " · " + formatRupiah(pilihan.harga)}</p>
          </div>
          <ul className="space-y-2">
            {daftar.map((item) => <li key={item.sumber} className={`brutal-border p-3 ${item.sumber === dipilih ? "border-accent-green bg-brand-tint" : ""}`}>
              <button type="button" aria-pressed={dipilih === item.sumber} onClick={() => pilih(item.sumber)}
                className="flex w-full cursor-pointer flex-wrap items-baseline justify-between gap-x-2 text-left font-semibold">
                <span>{item.warung}</span><span className="text-brand-green">{formatRupiah(item.harga)}</span>
              </button>
              <p className="my-1 text-sm">{item.menu}</p>
              <a href={item.sumber} className="text-sm font-semibold text-accent-green underline">Lihat menu di MenuKuliner</a>
            </li>)}
          </ul>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink/70">Daftar menu diperiksa {tanggalIndonesia(tanggalCekDaftar)}. Harga di aplikasi dapat berubah karena promo. Isi paket bisa berbeda.</p>
        {kelompok && <AnalisisKompetitor key={namaKota + kelompok} kota={namaKota} kelompok={kelompok}
          nama={cariKelompokMenu(menu) === kelompok ? menu : kelompok}
          hargaAwal={cariKelompokMenu(menu) === kelompok ? hargaAntar : undefined} />}
      </> : <p className="my-4 text-sm">Belum ada harga pembanding untuk {menu} di {kota}.</p>}
      <a href={`https://www.google.com/maps/search/?${pencarian}`} className="mt-3 inline-block text-sm font-semibold text-accent-green underline">Cari warung lain di Google Maps</a>
    </section>
  );
}
