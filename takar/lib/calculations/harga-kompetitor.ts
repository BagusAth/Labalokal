import { cariKelompokMenu, daftarPembanding, type HargaPembanding } from "../data/harga-pembanding";

// Binary TF-IDF and cosine distance over the published menu descriptions.
// Do not infer the price of an unsupported dish from a shared side or topping.
function kata(teks: string) {
  return new Set(teks.toLowerCase().replace(/\bnasgor\b/g, "nasi goreng")
    .replace(/\bcrispy\b/g, "kriuk").match(/[a-z]+/g)?.filter(
      (word) => !["dan", "dengan", "plus", "ekstra", "paket"].includes(word),
    ));
}

const katalog = daftarPembanding.map((item) => ({ item, kata: kata(item.menu) }));
const bobot = new Map<string, number>();
for (const dokumen of katalog) {
  for (const term of dokumen.kata) bobot.set(term, (bobot.get(term) ?? 0) + 1);
}
function idf(term: string) {
  return 1 + Math.log((1 + katalog.length) / (1 + (bobot.get(term) ?? 0)));
}
function norma(k: Set<string>) {
  return Math.sqrt([...k].reduce((sum, term) => sum + idf(term) ** 2, 0));
}

export function analisisKompetitor(nama: string, kota: string, kelompok: HargaPembanding["kelompok"]) {
  if (cariKelompokMenu(nama) !== kelompok) return null;
  const kueri = kata(nama);
  const pembanding = katalog.filter(({ item }) => item.kota === kota && item.kelompok === kelompok)
    .map((dokumen) => {
      const irisan = [...kueri].filter((term) => dokumen.kata.has(term));
      const skor = irisan.reduce((sum, term) => sum + idf(term) ** 2, 0) / (norma(kueri) * norma(dokumen.kata));
      return { item: dokumen.item, skor };
    }).filter(({ skor }) => skor > 0).sort((a, b) => b.skor - a.skor).slice(0, 3);

  if (pembanding.length < 2) return null;
  const total = pembanding.reduce((sum, row) => sum + row.skor, 0);
  const acuan = pembanding.reduce((sum, row) => sum + row.skor * row.item.harga, 0) / total;
  const harga = pembanding.map(({ item }) => item.harga);
  return { acuan: Math.round(acuan / 500) * 500, min: Math.min(...harga), max: Math.max(...harga),
    jumlah: pembanding.length, terdekat: pembanding[0].item };
}
