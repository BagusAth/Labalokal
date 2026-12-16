"use client";
import Link from "next/link";
import { useState } from "react";
import { hitungHargaLokasi } from "@/lib/calculations/harga-lokasi";
import { formatRupiah } from "@/lib/formatRupiah";
import { HargaPesanAntar } from "@/components/menu/HargaPesanAntar";

const cities = [
  { name: "Semarang", price: 40000 },
  { name: "Bandung", price: 50000 },
];

export default function Demo() {
  const [index, setIndex] = useState(0);
  const city = cities[index];
  const result = hitungHargaLokasi(
    [
      {
        id: "ayam",
        nama: "Ayam",
        pasar: true,
        jumlahPerPorsi: 0.2,
        hargaWarung: null,
      },
    ],
    new Map([["ayam", { harga: city.price, tanggal: "2026-12-16" }]]),
    1000,
  );
  return (
    <main className="mx-auto max-w-2xl p-5">
      <section className="brutal-card space-y-4 bg-white p-6">
        <h1 className="font-heading text-3xl font-bold">Demo warung ayam</h1>
        <p>
          Contoh resep untuk lima porsi memakai 1 kg ayam dan kemasan Rp1.000
          per porsi. Harga bahan memakai data contoh.
        </p>
        <label className="block font-bold">
          Kota belanja
          <select
            className="block w-full bg-cream p-3 brutal-border-2"
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
          >
            {cities.map((c, i) => (
              <option key={c.name} value={i}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <p>
          Ayam {formatRupiah(city.price)}/kg · Modal{" "}
          {formatRupiah(result.modal!)} per porsi
        </p>
        <HargaPesanAntar
          modal={result.modal!}
          hargaLangsung={result.hargaJual!}
        />
        <Link className="block font-bold underline" href="/login">
          Masuk untuk mencatat penjualan warungmu
        </Link>
      </section>
    </main>
  );
}
