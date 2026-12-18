export const JUMLAH_LANGKAH_PANDUAN = 4;
export const TAHAP_PANDUAN_SELESAI = 5;

export const tahapPanduan = [
  { path: "/dashboard/pengaturan", singkat: "Warung", judul: "Atur lokasi warung", petunjuk: "Isi nama warung dan pilih kota tempat kamu belanja bahan. Simpan untuk mulai membuat resep." },
  { path: "/dashboard/menu/tambah", singkat: "Resep", judul: "Hitung modal menu pertama", petunjuk: "Pilih satu menu yang sering terjual. Isi harga jual, jumlah porsi sekali masak, lalu tambahkan bahan dan takarannya." },
  { path: "/dashboard/belanja", singkat: "Belanja", judul: "Catat harga belanja", petunjuk: "Unggah nota atau isi satu bahan secara manual. Kalau belum punya nota, langkah ini bisa dilewati." },
  { path: "/dashboard", singkat: "Ringkasan", judul: "Lihat hasil pertamamu", petunjuk: "Lihat modal dan untung per porsi di daftar menu. Buka salah satu menu untuk membandingkan harga jual dengan warung lain." },
] as const;

export function langkahPanduanValid(value: unknown): number | null {
  const step = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(step) || step < 1 || step > JUMLAH_LANGKAH_PANDUAN) {
    return null;
  }
  return step;
}

/**
 * Menu yang sudah dibuat adalah bukti bahwa langkah menu sudah dilewati.
 * Ini membuat pengguna dapat melanjutkan dengan benar walau tab ditutup tepat
 * setelah menu tersimpan tetapi sebelum progres panduan sempat diperbarui.
 */
export function langkahAktifPanduan({
  tersimpan,
  jumlahMenu,
  sudahSelesai,
}: {
  tersimpan: unknown;
  jumlahMenu: number;
  sudahSelesai: boolean;
}): number {
  const langkahTersimpan = langkahPanduanValid(tersimpan) ?? 1;

  if (sudahSelesai) return TAHAP_PANDUAN_SELESAI;
  if (jumlahMenu > 0) return Math.max(langkahTersimpan, 3);
  return langkahTersimpan;
}

/**
 * Panduan tidak punya halaman sendiri. Setiap tahap menunjuk langsung ke
 * halaman kerja yang menyimpan data warung sungguhan.
 */
export function tujuanPanduan(input: {
  tersimpan: unknown;
  jumlahMenu: number;
  sudahSelesai: boolean;
}): string {
  const langkah = langkahAktifPanduan(input);
  return langkah === TAHAP_PANDUAN_SELESAI
    ? "/dashboard"
    : tahapPanduan[langkah - 1].path + "?tur=" + langkah;
}
