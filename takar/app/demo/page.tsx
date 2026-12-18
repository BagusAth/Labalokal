"use client";

import { PembandingLokal } from "@/components/menu/PembandingLokal";
import { BrandLogo } from "@/components/layout/BrandLogo";
import Link from "next/link";
import { useState } from "react";
import { hitungHargaLokasi, hitungHargaPesanAntar, KOMISI_MAKS } from "@/lib/calculations/harga-lokasi";
import { entryAmounts } from "@/lib/kas/ledger";
import { formatRupiah } from "@/lib/formatRupiah";

const cities = [
  { name: "Semarang", price: 40000 },
  { name: "Bandung", price: 50000 },
];
const portionsPerBatch = 5;
const packaging = 1000;
const currentPrice = 14000;
const chicken = {
  id: "ayam", nama: "Ayam", pasar: true,
  jumlahPerPorsi: 1 / portionsPerBatch, hargaWarung: null,
};

export default function Demo() {
  const [city, setCity] = useState(cities[0]);
  const [delivery, setDelivery] = useState(true);
  const [commission, setCommission] = useState(20);
  const [quantity, setQuantity] = useState(1);
  const rate = delivery ? commission : 0;
  const location = hitungHargaLokasi(
    [chicken], new Map([[chicken.id, { harga: city.price, tanggal: "2026-12-16" }]]), packaging,
  );
  if (location.modal === null || location.hargaJual === null) return <main>Harga contoh belum tersedia.</main>;
  const cost = location.modal;
  const suggested = delivery ? hitungHargaPesanAntar(cost, rate).hargaJual : location.hargaJual;
  const sale = { kind: "sale" as const, quantity, cost, fee: rate };
  const previous = entryAmounts({ ...sale, price: currentPrice });
  const next = entryAmounts({ ...sale, price: suggested });

  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 sm:px-8">
      <header className="flex items-center justify-between gap-3 border-b border-ink/15 py-4">
        <BrandLogo />
        <Link className="action-secondary" href="/login">Masuk ke warung</Link>
      </header>
      <div className="py-7 sm:py-10">
        <h1 className="font-heading text-3xl leading-tight font-bold sm:text-5xl">Berapa harga jual per porsi?</h1>
        <p className="mt-3 max-w-2xl text-ink/75">Bandingkan harga jual langsung dan pesan-antar di Semarang dan Bandung.</p>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-[1fr_1.1fr]">
        <section className="brutal-card space-y-5 bg-white p-5 sm:p-6" aria-labelledby="recipe-title">
          <div>
            <h2 id="recipe-title" className="font-heading text-xl font-bold">Resep contoh · Ayam</h2>
            <p className="mt-1 text-sm">1 kg ayam untuk 5 porsi, ditambah kemasan {formatRupiah(packaging)} per porsi.</p>
          </div>
          <fieldset>
            <legend className="mb-2 font-semibold">Kota belanja</legend>
            <div className="grid grid-cols-2 gap-2">
              {cities.map((item) => (
                <label key={item.name} className={`rounded-lg border p-3 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-green ${city === item ? "border-accent-green bg-brand-tint" : "border-ink/25"}`}>
                  <input type="radio" name="kota" checked={city === item} onChange={() => setCity(item)} className="mr-2 accent-accent-green" />
                  <span className="font-semibold">{item.name}</span>
                  <span className="mt-1 block text-sm">{formatRupiah(item.price)}/kg</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink/70">Harga ayam di simulasi ini memakai data contoh.</p>
          </fieldset>
          <label className="block font-semibold">Cara jual
            <select className="brutal-border mt-2 block w-full bg-white p-3" value={delivery ? "antar" : "langsung"} onChange={(e) => setDelivery(e.target.value === "antar")}>
              <option value="antar">Pesan-antar lewat aplikasi</option>
              <option value="langsung">Jual langsung</option>
            </select>
          </label>
          {delivery && <label className="block font-semibold">Komisi aplikasi · {commission}%
            <input className="my-4 block w-full" aria-label="Komisi aplikasi" aria-valuetext={commission + " persen"} type="range" min={0} max={KOMISI_MAKS} value={commission} onChange={(e) => setCommission(e.target.valueAsNumber)} />
          </label>}
        </section>
        <section className="space-y-4" aria-labelledby="suggestion-title">
          <div className="cash-sheet">
            <h2 id="suggestion-title" className="font-semibold">Saran harga · {city.name}</h2>
            <output aria-live="polite" className="mt-1 block font-heading text-4xl font-bold sm:text-5xl">{formatRupiah(suggested)} <span className="text-base font-normal">/ porsi</span></output>
            <p className="mt-3 text-sm">Target sisa {location.targetPersen}% dari harga jual setelah modal dan komisi. Harga dibulatkan ke atas per Rp 500.</p>
          </div>
          <div className="brutal-card bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading text-xl font-bold">Sisa dari pesanan</h3>
              <label className="flex items-center gap-2 text-sm">Jumlah porsi
                <select className="brutal-border bg-white p-2" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                  {[1, 2, 5, 10].map((n) => <option key={n}>{n}</option>)}
                </select>
              </label>
            </div>
            <table className="w-full border-collapse text-right text-sm tabular-nums">
              <caption className="sr-only">Perbandingan hasil penjualan untuk {quantity} porsi</caption>
              <thead><tr className="border-b border-ink/20">
                <th scope="col" className="pb-2 text-left">Rincian</th>
                <th scope="col" className="pb-2">Harga lama<br />{formatRupiah(currentPrice)}</th>
                <th scope="col" className="pb-2 text-accent-green">Harga saran<br />{formatRupiah(suggested)}</th>
              </tr></thead>
              <tbody>
                {([
                  ["Penjualan", previous.gross, next.gross],
                  [`Komisi (${rate}%)`, previous.fees, next.fees],
                  ["Modal resep", quantity * cost, quantity * cost],
                  ["Sisa", previous.margin, next.margin],
                ] as const).map(([label, oldValue, newValue]) => (
                  <tr key={label} className={label === "Sisa" ? "border-t border-ink/25 font-bold" : ""}>
                    <th scope="row" className="py-2 text-left font-[inherit]">{label}</th>
                    <td>{formatRupiah(oldValue)}</td><td>{formatRupiah(newValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-ink/70">Modal per porsi di {city.name} = {formatRupiah(city.price / portionsPerBatch)} ayam + {formatRupiah(packaging)} kemasan. Sisa ini belum mencakup biaya lain warung.</p>
          </div>
        </section>
      </div>
      <div className="mt-5"><PembandingLokal key={city.name} kota={city.name} menu="Ayam geprek" hargaAntar={delivery ? suggested : undefined} /></div>
    </main>
  );
}
