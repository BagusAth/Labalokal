import { AMBANG, saranHarga } from "../margin";

export interface BahanLokasi {
  id: string;
  nama: string;
  pasar: boolean;
  jumlahPerPorsi: number;
  hargaWarung: number | null;
}

export interface HargaWilayah {
  harga: number;
  tanggal: string;
}

export function hitungHargaLokasi(
  bahan: BahanLokasi[],
  hargaWilayah: Map<string, HargaWilayah>,
  biayaTetap: number,
) {
  let modal = biayaTetap;
  const kurang: string[] = [];
  const tanggal: string[] = [];
  for (const item of bahan) {
    const lokal = item.pasar ? hargaWilayah.get(item.id) : undefined;
    const harga = item.pasar ? lokal?.harga : item.hargaWarung;
    if (harga == null || !Number.isFinite(harga) || harga <= 0) {
      kurang.push(item.nama);
      continue;
    }
    modal += item.jumlahPerPorsi * harga;
    if (lokal) tanggal.push(lokal.tanggal);
  }

  const tersedia = kurang.length === 0 && tanggal.length > 0;
  return {
    kurang,
    jumlahPasar: tanggal.length,
    tanggalTerlama: tanggal.sort()[0] ?? null,
    modal: tersedia ? Math.round(modal) : null,
    hargaJual: tersedia ? saranHarga(modal) : null,
    targetPersen: AMBANG.marginTargetMin * 100,
  };
}
