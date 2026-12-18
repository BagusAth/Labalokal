"use client";

import { useId, useState } from "react";
import { analisisKompetitor } from "@/lib/calculations/harga-kompetitor";
import type { KelompokMenu } from "@/lib/data/harga-pembanding";
import { formatRupiah } from "@/lib/formatRupiah";
import { RupiahInput } from "@/components/ui/RupiahInput";

interface Props {
  kota: string;
  kelompok: KelompokMenu;
  nama: string;
  hargaAwal?: number;
}

export function AnalisisKompetitor({ kota, kelompok, nama, hargaAwal }: Props) {
  const id = useId();
  const [menu, setMenu] = useState(nama);
  const [harga, setHarga] = useState<number | "" | undefined>();
  const [hasil, setHasil] = useState<ReturnType<typeof analisisKompetitor>>();
  const hargaUji = harga ?? hargaAwal ?? "";
  const keterangan = hasil && typeof hargaUji === "number" && hargaUji > 0
    ? hargaUji < hasil.min ? formatRupiah(hasil.min - hargaUji) + " di bawah harga terendah."
    : hargaUji > hasil.max ? formatRupiah(hargaUji - hasil.max) + " di atas harga tertinggi."
    : "Masuk dalam rentang harga pembanding."
    : null;

  return <details className="disclosure mt-4 rounded-lg border border-ink/20 bg-cream-surface">
    <summary className="px-4 font-semibold">Analisis harga dengan AI</summary>
    <div className="space-y-4 px-4 pb-4">
      <p className="text-sm text-ink/75">Coba nama varian dan harga jual pesan-antar untuk melihat posisi menumu di {kota}.</p>
      <form className="grid items-end gap-3 sm:grid-cols-2" onSubmit={(e) => {
        e.preventDefault(); setHasil(analisisKompetitor(menu, kota, kelompok));
      }}>
        <label className="text-sm font-semibold">Nama menu yang dibandingkan
          <input required maxLength={120} value={menu} onChange={(e) => { setMenu(e.target.value); setHasil(undefined); }}
            className="brutal-border mt-1 block w-full bg-white p-3" />
        </label>
        <label htmlFor={id} className="text-sm font-semibold">Harga pesan-antar per porsi
          <RupiahInput id={id} required min={1} max={99999999} placeholder="Mis. 18.000" value={hargaUji}
            wrapperClassName="mt-1" className="brutal-border bg-white py-3 pr-2" onValueChange={setHarga} />
        </label>
        <button className="action-primary justify-self-start">Analisis harga</button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {hasil === null && <p className="text-sm">Belum ada cukup menu sejenis. Gunakan nama yang memuat “{kelompok}” atau ubah pilihan menu pembanding.</p>}
        {hasil && <div className="space-y-2 rounded-lg bg-brand-tint p-4 text-sm">
          <p className="font-semibold">Harga acuan dari {hasil.jumlah} warung</p>
          <strong className="block font-heading text-2xl text-brand-green">{formatRupiah(hasil.acuan)} <span className="text-sm font-normal">/ porsi</span></strong>
          {keterangan && <p><strong>Harga uji {formatRupiah(Number(hargaUji))}.</strong> {keterangan}</p>}
          <p>Nama menu terdekat adalah <a className="font-semibold text-accent-green underline" href={hasil.terdekat.sumber}>{hasil.terdekat.menu} di {hasil.terdekat.warung}</a>.</p>
          <p className="text-xs text-ink/75">Model memberi bobot lebih besar pada nama menu yang mirip, lalu membulatkan acuan ke Rp500 terdekat. Bandingkan isi paket, modal, dan komisi sebelum menetapkan harga.</p>
        </div>}
      </div>
    </div>
  </details>;
}
