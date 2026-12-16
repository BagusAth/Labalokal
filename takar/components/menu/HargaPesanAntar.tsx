"use client";

import Link from "next/link";
import { useState } from "react";
import { hitungHargaPesanAntar, KOMISI_MAKS } from "@/lib/calculations/harga-lokasi";
import { formatRupiah } from "@/lib/formatRupiah";

export function HargaPesanAntar({ modal, hargaLangsung, menuId, awal = 20 }: { modal: number; hargaLangsung: number; menuId?:string; awal?:number }) {
  const [komisi, setKomisi] = useState(awal);
  const antar = hitungHargaPesanAntar(modal, komisi);

  return (
    <div className="my-4">
      <label className="block text-sm font-bold">
        Simulasi komisi aplikasi · {komisi}%
        <input
          type="range" name="komisi" form={menuId ? "pilih-wilayah" : undefined}
          min={0}
          max={KOMISI_MAKS}
          step={1}
          value={komisi}
          onChange={(event) => setKomisi(event.currentTarget.valueAsNumber)}
          aria-label="Simulasi komisi aplikasi"
          aria-valuetext={komisi + " persen"}
          className="my-3 block w-full max-w-sm"
        />
      </label>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="bg-white p-3 brutal-border-2">
          <dt className="text-sm font-bold">Jual langsung</dt>
          <dd className="my-1 font-mono text-2xl font-bold">{formatRupiah(hargaLangsung)}</dd>
          <dd className="text-xs">Sisa per porsi {formatRupiah(hargaLangsung - modal)}</dd>
        </div>
        <div className="bg-white p-3 brutal-border-2">
          <dt className="text-sm font-bold">Pesan-antar</dt>
          <dd className="my-1 font-mono text-2xl font-bold">{formatRupiah(antar.hargaJual)}</dd>
          <dd className="text-xs">Potongan {formatRupiah(antar.potongan)} · Sisa per porsi {formatRupiah(antar.sisa)}</dd>
        </div>
      </dl>
      {menuId && <div className="mt-3 flex flex-wrap gap-4 font-bold underline">
        <Link href={`/dashboard/kas?menu=${menuId}&harga=${hargaLangsung}`}>Catat jual langsung</Link>
        <Link href={`/dashboard/kas?menu=${menuId}&harga=${antar.hargaJual}&komisi=${komisi}&kanal=antar`}>Catat jual pesan-antar</Link>
      </div>}
    </div>
  );
}
