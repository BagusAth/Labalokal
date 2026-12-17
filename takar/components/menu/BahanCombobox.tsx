"use client";

import { useId, useMemo, useState } from "react";
import { cariBahan, type BahanTersedia, type HasilCari } from "@/lib/bahan/cari";
import type { SaranUmum } from "@/lib/bahan/katalog-pasar";

interface Props {
  daftar: BahanTersedia[];
  saranUmum: SaranUmum[];
  sudahDipakai?: Set<string>;
  onPilih: (hasil: HasilCari) => void;
  label?: string;
  placeholder?: string;
}

const TANPA_BAHAN = new Set<string>();

export function BahanCombobox({
  daftar,
  saranUmum,
  sudahDipakai = TANPA_BAHAN,
  onPilih,
  label = "Cari atau tulis nama bahan",
  placeholder = "Contoh: ayam, cabe, atau saus sambal",
}: Props) {
  const id = useId();
  const [kueri, setKueri] = useState("");
  const [aktif, setAktif] = useState(-1);
  const [terbuka, setTerbuka] = useState(false);
  const hasil = useMemo(
    () => cariBahan(daftar, saranUmum, kueri, sudahDipakai),
    [daftar, kueri, saranUmum, sudahDipakai],
  );

  const hasilTerbuka = terbuka && Boolean(kueri.trim()) && hasil.length > 0;

  function pilih(item: HasilCari) {
    onPilih(item);
    setKueri("");
    setAktif(-1);
    setTerbuka(false);
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="block font-heading text-sm font-bold">
        {label}
      </label>
      <input
        id={id}
        value={kueri}
        onChange={(event) => { setKueri(event.target.value); setAktif(-1); setTerbuka(true); }}
        onBlur={() => setTerbuka(false)}
        onFocus={() => setTerbuka(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setTerbuka(false);
            setAktif(-1);
          }
          if (!kueri.trim() || !hasil.length) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const index = event.key === "ArrowDown"
              ? Math.min(aktif + 1, hasil.length - 1)
              : aktif < 0 ? hasil.length - 1 : Math.max(aktif - 1, 0);
            setTerbuka(true);
            setAktif(index);
            requestAnimationFrame(() => document.getElementById(`${id}-${index}`)?.scrollIntoView({ block: "nearest" }));
          }
          if (event.key === "Enter" && hasilTerbuka) {
            event.preventDefault();
            pilih(hasil[aktif] ?? hasil[0]);
          }
        }}
        role="combobox"
        aria-expanded={hasilTerbuka}
        aria-activedescendant={hasilTerbuka && hasil[aktif] ? `${id}-${aktif}` : undefined}
        aria-controls={hasilTerbuka ? `${id}-hasil` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={placeholder}
        className="mt-1 w-full bg-white p-3 font-heading text-sm brutal-border-2 focus:bg-warning-yellow/10"
      />
      {hasilTerbuka && (
        <div
          id={`${id}-hasil`}
          role="listbox"
          aria-label={label}
          className="mt-1 max-h-60 w-full overflow-y-auto bg-white p-1 brutal-border-2"
        >
          {hasil.map((item, index) => {
            const key = item.tipe === "tersedia" ? item.bahan.id : item.tipe === "saran" ? `saran-${item.saran.nama}` : `baru-${item.nama}`;
            const judul = item.tipe === "tersedia" ? item.bahan.namaTampil : item.tipe === "saran" ? item.saran.nama : `Tambah “${item.nama}” sebagai bahan baru`;
            const keterangan = item.tipe === "tersedia"
              ? item.bahan.jenis === "pasar" ? "Harga pasar tersedia" : "Bahan warungmu"
              : item.tipe === "saran" ? "Bahan yang umum dipakai warung" : "Kamu akan mengisi harga belanjanya";
            return (
              <button
                key={`${key}-${index}`}
                type="button"
                role="option"
                id={`${id}-${index}`}
                tabIndex={-1}
                aria-selected={aktif === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pilih(item)}
                className="block w-full border-b border-ink/15 px-3 py-2 text-left last:border-b-0 hover:bg-cream aria-selected:bg-accent-green/10"
              >
                <strong className="block font-heading text-sm">{judul}</strong>
                <span className="block text-xs text-ink/65">{keterangan}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
