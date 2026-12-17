# LabaLokal untuk TECHCOMFEST 2027

**Keputusan produk · Zoe dan Bagus · 17 Desember 2026**

Seorang pemilik warung menjual ayam Rp14.000 per porsi lewat aplikasi. Jika ia belanja di kota lain, apakah harga itu masih menutup modal dan komisi? Di LabaLokal, ia bisa memakai resep yang sama, memilih kota belanja, lalu melihat rupiah yang tersisa di harga lama dan harga saran. [Coba tanpa akun](https://labalokal.vercel.app/demo)

## Pengguna, masalah, dan bukti

**Pengguna utama** adalah pemilik warung makanan yang mengetahui takaran sekali masak dan menjual menu yang sama secara langsung dan lewat aplikasi. Satu studi pendampingan UMKM mendokumentasikan produsen arem-arem dan risol mayo yang mengacu pada harga pasar tanpa menghitung HPP secara rinci. Temuan itu menunjukkan contoh masalah nyata pada satu usaha. Seberapa sering warung sasaran mengalami masalah serupa masih perlu diuji. [Studi pendampingan perhitungan HPP](https://bengawan.poltekindonusa.ac.id/index.php/jurnal_bengawan/article/download/183/100#page=3)

**Alternatif pengguna** meliputi membagi nota belanja di kertas atau memakai kalkulator HPP dan harga jual. Kalkulator seperti Apptify sudah membandingkan kanal penjualan. Pembeda yang didemokan LabaLokal adalah menelusuri keputusan dari harga bahan di kota pilihan, takaran satu resep, hingga sisa uang pada harga jual warung saat ini. PIHPS menyediakan harga survei pasar yang dapat berbeda dari nota pemasok masing-masing. [Kalkulator Apptify](https://apptify.id/kalkulator/harga-jual) · [Kalkulator HPP Ringkes](https://ringkes.app/id/tools/hitung-hpp) · [FAQ PIHPS Bank Indonesia](https://www.bi.go.id/hargapangan/Informasi/FAQ)

**Subtema pilihan tim** adalah Economy & Digital Empowerment (SDG 8). Kontribusi yang dapat diperlihatkan adalah membantu pemilik usaha menghitung keputusan harga. Dampak terhadap pendapatan perlu dibuktikan lewat penggunaan nyata. [Kategori Web Application](https://techcomfest.ukmpcc.org/competition/web-application)

## Alur yang sudah tersedia

| Langkah | Aksi | Hasil yang bisa diperiksa |
|---|---|---|
| 1. Coba tanpa akun | Buka demo. Resep contoh memakai 1 kg ayam untuk lima porsi dan kemasan Rp1.000 per porsi. | Semarang memakai contoh Rp40.000/kg. Modalnya Rp9.000/porsi. |
| 2. Ganti kota | Pindah ke Bandung dengan harga contoh Rp50.000/kg. Pertahankan komisi 20%. | Modal menjadi Rp11.000. Dari harga lama Rp14.000, terpotong Rp2.800 dan tersisa Rp200. |
| 3. Uji keputusan | Bandingkan dengan harga saran Rp17.000, lalu pilih lima porsi. | Pada harga saran, pembeli membayar Rp85.000, komisi Rp17.000, modal Rp55.000, sisa Rp13.000. Pada harga lama, sisa lima porsi Rp1.000. |
| 4. Ganti kanal | Pilih jual langsung di Bandung. | Komisi menjadi nol dan saran Rp13.000. Pemilik bisa tetap memilih harga lama. |
| 5. Pakai resep warung | Masuk, pilih menu, buka **Harga jual per kota** dan hitung. | Halaman menunjukkan data kota dan tanggal pengamatan, atau bahan yang datanya kurang. Jika lengkap, bandingkan sisa pada harga menu dan lanjutkan ke buku kas untuk meninjau transaksi sebelum menyimpan. |

Harga saran menargetkan sisa 15% dari harga jual dan dibulatkan ke atas per Rp500. Dalam contoh Bandung, Rp11.000 dibagi 0,65 menghasilkan sekitar Rp16.923, dibulatkan ke Rp17.000. Angka 0,65 berasal dari 100% dikurangi 20% komisi dan 15% target sisa. “Sisa” menghitung biaya yang masuk resep dan potongan kanal. Sewa, tenaga kerja atau promo tambahan perlu diperhitungkan pemilik bila belum tercatat.

**Batas demo dan dependensi.** Dua harga kota di demo adalah contoh tetap agar orang dapat mengulang perhitungan. Halaman menu warung memakai harga PIHPS yang tersedia dalam 14 hari terakhir, bahan pribadi dan biaya tambahan warung. Demo publik bisa berjalan tanpa akun atau akses BI. Alur pesanan WhatsApp membuka draf yang dikirim sendiri oleh pembeli. Untuk rekaman akun, gunakan akun tim yang sudah siap dan data yang boleh ditampilkan.

## Rubrik dan prioritas pengujian

Bobot di bawah berasal dari panitia. Angka kolom kedua adalah **perkiraan internal sebelum video**, sebagai dasar membagi waktu tim. Nilai resmi sepenuhnya di tangan juri. [Rulebook Web Application](https://techcomfest.ukmpcc.org/pdf/rulebook/Rulebook%20WEB%20APP%20Techcomfest%202027.pdf)

| Kriteria dan bobot | Estimasi | Bukti yang tersedia dan yang perlu dilengkapi |
|---|---:|---|
| Fungsi dan performa · 30 | 23/30 | Demo dapat diulang, kalkulasi sama dengan aplikasi. Uji ulang satu kota pada akun warung dan ukur waktu buka dari perangkat seluler dengan koneksi biasa. |
| Kesesuaian tema dan solusi · 25 | 19/25 | Satu keputusan usaha dengan angka yang bisa diperiksa. Perlu pengamatan pengguna untuk mendukung klaim dampak. |
| UI/UX dan estetika · 25 | 20/25 | Label kota, komisi, modal dan sisa tampil bersama. Amati apakah pedagang dapat menjelaskan beda omzet dan sisa tanpa petunjuk. |
| Kelengkapan dan kualitas video · 20 | 0/20 | Naskah tersedia. Nilai konservatif sampai video final dapat diputar lewat tautan publik. |
| **Total perkiraan saat ini** | **62/100** | Rekaman dan uji pengguna memberi bahan paling langsung untuk memperkuat penilaian. |

**Asumsi yang perlu diuji.** Pemilik dapat memperkirakan porsi sekali masak dan memahami komisi aplikasinya. Minta tiga pedagang mencoba tugas “berapa sisa lima pesanan di Bandung jika harga dipertahankan?” Catat durasi dari membuka demo, jawaban rupiah, apakah perlu bantuan, dan satu istilah yang membingungkan. Target usulan adalah sedikitnya dua dari tiga menjawab Rp1.000 dalam 90 detik tanpa bantuan. Laporkan jumlah peserta dan hasil aktual, termasuk yang gagal. Skenario ini menguji pemahaman dan belum mengukur laba usaha.

## Pembagian kerja sampai pengumpulan

| Prioritas dan pemilik | Pekerjaan | Selesai ketika |
|---|---|---|
| P0 · Zoe, 17 Des | Cek aplikasi produksi dari sesi baru di ponsel, lalu uji akun warung, pembanding kota, dan buku kas dengan satu transaksi contoh. | Ada bukti hasil dan angka cocok dengan catatan uji. Siapkan akun uji terpisah jika dibutuhkan juri. |
| P0 · Bagus, 17 Des | Periksa verifikasi tim di dashboard dan siapkan rekaman berdasarkan alur di bawah. | Akses pengumpulan tersedia, seluruh adegan memiliki data contoh, dan layar bisa dibaca pada ukuran ponsel. |
| P1 · Bagus dengan Zoe, 18 Des pagi | Jalankan uji singkat dengan pedagang, catat temuan dan perbaiki hambatan yang membuat tugas utama gagal. | Tim bisa menyebut jumlah peserta, hasil sebenarnya dan satu perubahan yang diuji ulang. |
| P0 · Bagus, 18 Des | Rekam, tambahkan narasi atau takarir, unggah ke Drive dengan akses lihat. Zoe membuka ketiga tautan dari sesi baru. | Video bisa diputar dari awal hingga akhir, repo terbaca dan aplikasi dapat dicoba. |
| P0 · Zoe, 18 Des sebelum 23.59 WIB | Kirim tiga tautan lewat dashboard dan simpan bukti penerimaan. | Dashboard menunjukkan pengumpulan berhasil. |

## Naskah demo untuk Bagus

Durasi kerja yang diusulkan dua menit. Angka di bawah adalah ilustrasi, sehingga tetap beri label **data contoh** di layar.

| Waktu | Visual dan narasi |
|---|---|
| 0:00–0:15 | Buka dengan pertanyaan pemilik warung. “Ayam saya jual Rp14.000. Kalau saya pindah tempat belanja dan aplikasi memotong 20%, berapa yang tersisa?” |
| 0:15–0:40 | Tampilkan resep lima porsi. Pilih Semarang lalu Bandung. Baca perubahan modal Rp9.000 menjadi Rp11.000. |
| 0:40–1:05 | Sorot kolom harga lama dan saran. Di Bandung, Rp14.000 menyisakan Rp200 per porsi. Pada harga Rp17.000, sisa menjadi Rp2.600. Tunjukkan perhitungan lima porsi. |
| 1:05–1:35 | Buka satu menu pada akun tim. Tampilkan nama kota, tanggal pengamatan dan komisi sebelum meninjau isian buku kas. Jelaskan mengapa harga survei dan nota warung bisa berbeda. |
| 1:35–2:00 | Perlihatkan keputusan yang bisa diambil pemilik. Jika sudah ada uji pengguna, sebut hasil dan jumlah pesertanya. Akhiri dengan tautan demo supaya juri dapat mencoba perhitungan sendiri. |

## Pengumpulan dan hal yang masih terbuka

Panitia meminta URL aplikasi publik, repo GitHub, dan video demo Google Drive melalui dashboard. Tenggat kategori adalah **18 Desember 2026 pukul 23.59 WIB**. Dua tautan pertama tersedia. Tim masih perlu mengisi URL video, memeriksa akses penonton dan menyimpan bukti pengumpulan. Status pendaftaran tim dan penilaian panitia atas riwayat karya belum terverifikasi. Saat menjelaskan pengembangan, sebutkan basis Takar dan tunjukkan perubahan LabaLokal yang benar-benar dapat dicoba. [Aplikasi](https://labalokal.vercel.app) · [Repo](https://github.com/ZoeMohamed/Labalokal) · [Rulebook kategori](https://techcomfest.ukmpcc.org/pdf/rulebook/Rulebook%20WEB%20APP%20Techcomfest%202027.pdf) · [Rulebook umum](https://techcomfest.ukmpcc.org/pdf/rulebook/General%20Rulebook%20Techcomfest%202027.pdf)
