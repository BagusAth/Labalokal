export const kelompokMenu = ["Ayam geprek", "Nasi goreng"] as const;
export type KelompokMenu = typeof kelompokMenu[number];

interface HargaPembanding {
  kota: string;
  kelompok: KelompokMenu;
  warung: string;
  menu: string;
  harga: number;
  titik: [number, number];
  sumber: string;
}

// Harga yang tertera pada daftar menu pesan-antar, beserta titik cabang dari halaman yang sama.
export const tanggalCekDaftar = "2026-12-17";
export const daftarPembanding: HargaPembanding[] = [
  {
    kota: "Semarang", kelompok: "Ayam geprek", warung: "Ayam Geprek Mak’e Syila",
    menu: "Paket Ayam Geprek · dengan nasi dan lalapan", harga: 15000, titik: [-6.980108, 110.417915],
    sumber: "https://menukuliner.net/menu/844987/ayam-geprek-make-syila-semarang-tengah",
  },
  {
    kota: "Semarang", kelompok: "Ayam geprek", warung: "Ayam Geprek Pedas Bless",
    menu: "Ayam Geprek Gaspol + Nasi", harga: 19000, titik: [-6.983206, 110.415962],
    sumber: "https://menukuliner.net/menu/845218/ayam-geprek-pedas-bless-semarang-tengah",
  },
  {
    kota: "Bandung", kelompok: "Ayam geprek", warung: "Ayam Geprek Gold Chick, Dipati Ukur",
    menu: "Paket Ayam Geprek · dengan nasi", harga: 22990, titik: [-6.891926, 107.617546],
    sumber: "https://menukuliner.net/menu/67735/ayam-geprek-gold-chick-dipati-ukur",
  },
  {
    kota: "Bandung", kelompok: "Ayam geprek", warung: "Ayam Geprek De El El, Coblong",
    menu: "Nasi Ayam Geprek Ekstra Kriuk", harga: 24000, titik: [-6.89192963, 107.616661],
    sumber: "https://menukuliner.net/menu/67653/ayam-geprek-de-el-el-coblong",
  },
  {
    kota: "Semarang", kelompok: "Nasi goreng", warung: "Nasi Goreng Pak Sodiq",
    menu: "Nasi Goreng Telur", harga: 18000, titik: [-6.972773, 110.425179],
    sumber: "https://menukuliner.net/menu/865545/nasi-goreng-pak-sodiq-semarang-tengah",
  },
  {
    kota: "Semarang", kelompok: "Nasi goreng", warung: "Seafood Corner Kuliner",
    menu: "Nasi Goreng Cumi Item · dengan telur", harga: 34000, titik: [-6.976197, 110.416000],
    sumber: "https://menukuliner.net/menu/865656/nasi-goreng-seafood-corner-kuliner-semarang-tengah",
  },
  {
    kota: "Bandung", kelompok: "Nasi goreng", warung: "Nasi Goreng Barokah Mas Kholis",
    menu: "Nasi Goreng Plus Telur Ceplok", harga: 16500, titik: [-6.896622, 107.623375],
    sumber: "https://menukuliner.net/menu/109589/nasi-goreng-barokah-mas-kholis-coblong",
  },
  {
    kota: "Bandung", kelompok: "Nasi goreng", warung: "Warkop RB 26, Coblong",
    menu: "Nasi Goreng Kampung", harga: 17000, titik: [-6.88498068, 107.623177],
    sumber: "https://menukuliner.net/menu/132854/warkop-rb-26-coblong",
  },
];

export type { HargaPembanding };

export function cariKelompokMenu(menu: string) {
  const nama = menu.toLocaleLowerCase("id-ID");
  if (/\bgeprek\b/.test(nama) && /\bayam\b/.test(nama)) return kelompokMenu[0];
  if (/\b(nasi goreng|nasgor)\b/.test(nama)) return kelompokMenu[1];
  return null;
}
