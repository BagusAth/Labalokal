# PRD LabaLokal

**Keputusan harga dan pencatatan penjualan untuk warung kuliner**

Versi 1.1 untuk implementasi dan pengujian tim dua orang · 16 Desember 2026

LabaLokal membantu pemilik warung menjawab satu pertanyaan sebelum menetapkan harga: jika satu resep dijual langsung dan lewat aplikasi di kota yang sama, berapa harga per porsi agar biaya bahan dan komisi tertutup? Pemilik dapat membandingkan kota dengan resep dan tarif komisi yang sama. Setelah harga ditetapkan, transaksi yang dicatat menjadi dasar untuk memeriksa hasil penjualan sebenarnya.

**Basis implementasi:** [ZoeMohamed/Labalokal](https://github.com/ZoeMohamed/Labalokal). Semua tiket dan perubahan aplikasi masuk ke repositori ini. Baseline yang sudah diuji adalah [commit 3264c27](https://github.com/ZoeMohamed/Labalokal/tree/3264c27a68124d98351affabf6b1889e17b05e4f). [LabaCepat](https://github.com/BagusAth/LabaCepat) menjadi referensi ide komisi, catatan kas, dan etalase WhatsApp. PRD ini menggantikan PRD Takar lama sebagai acuan pekerjaan kompetisi.

### Keputusan lingkup

| Tahap | Hasil yang harus bisa dipakai |
|---|---|
| P0 · Demo kompetisi | Pemilik masuk, menyimpan resep, mengecek harga bahan per kota, membandingkan dua kanal, lalu mencoba harga untuk menu yang benar. Juri bisa mengulang skenario di lingkungan demo. |
| P1 · Pencatatan penjualan | Pemilik mencatat penjualan dan pengeluaran secara manual, lalu melihat omzet, komisi, dan arus kas. Input bahasa sehari-hari lewat CatatKas AI menyusul setelah alur manual stabil. |
| P2 · Etalase | Pemilik menerbitkan menu pilihan. Pembeli menyusun pesanan dan membukanya di WhatsApp. Pemilik mengonfirmasi penjualan ketika pesanan diterima. |

**Status implementasi.** Demo tanpa akun, buku kas, ringkasan 30 hari, draf CatatKas, dan etalase tersedia di aplikasi. Uji browser lokal mencakup perubahan komisi, kas, perubahan harga sebelum checkout, dan pencabutan menu publik. Supabase kompetisi sudah memiliki skema dan 110 wilayah. Orang A menyiapkan login dan Gemini di staging. Orang B mengulang uji dengan dua akun dan tautan etalase publik.

## 1 Pengguna dan alur utama

**Pengguna utama** adalah pemilik warung yang belanja dalam jumlah besar, memasak dalam batch, dan menentukan harga per porsi. Ia mengetahui uang yang dibayar, jumlah bahan yang dipakai, serta jumlah porsi yang dihasilkan. Antarmuka menerima angka-angka tersebut dengan satuan yang biasa dipakai di dapur.

**Pengguna demo** adalah juri atau anggota tim yang baru pertama membuka aplikasi. Mereka memerlukan warung contoh dengan resep, kota, dan tanggal harga yang terlihat. **Pembeli** baru menjadi pengguna pada P2 melalui tautan etalase publik.

### Skenario keputusan harga

1. Pemilik masuk, memberi nama warung, lalu memilih kota belanja. Jika belum ada menu, dashboard mengarah ke pembuatan resep pertama.
2. Ia mencatat ayam untuk lima porsi, menambahkan kemasan per porsi, lalu memasukkan harga jual saat ini. Detail menu memperlihatkan modal per porsi dan asal harga bahan.
3. Di **Harga jual per kota**, ia memilih Semarang dan mengatur komisi aplikasi. Hasil menampilkan harga langsung, harga pesan-antar, potongan platform, dan sisa per porsi.
4. Ia mengganti kota ke Bandung. Resep, porsi, biaya pribadi, dan komisi tetap sama. Perbedaan harga jual dapat ditelusuri ke biaya bahan pasar setempat.
5. Ia membuka **Coba Perubahan Harga** dari menu tersebut. Simulator memuat resep dan harga awal sesuai pilihan. Saat ingin mengubah harga aktual, ia melakukan tindakan simpan yang jelas pada menu.
6. Pada P1, ia mencatat jumlah porsi terjual dan kanalnya. Ringkasan membedakan proyeksi per porsi dari transaksi yang sudah dikonfirmasi.

### Cara menilai manfaatnya

Pada uji kegunaan awal, minta lima pengguna sasaran membandingkan dua kota dan menjelaskan alasan selisih harga. Target usulan: minimal empat orang menyelesaikannya tanpa bantuan dalam tiga menit setelah membuka detail menu. Catat waktu mulai–selesai, langkah yang membingungkan, dan apakah peserta dapat membedakan potongan platform dari sisa per porsi. Target ini belum merupakan hasil pengujian.

## 2 Kondisi awal dan kebutuhan rilis

Audit pada baseline menemukan bahwa build, lint, dan sembilan rangkaian tes lulus. Uji browser lokal mencakup pembuatan, perubahan dan penghapusan menu, konfirmasi contoh nota, penyimpanan pengaturan, serta simulasi harga di layar desktop dan ponsel. Hasil lokal ini menjadi dasar regresi saat menyiapkan deployment kompetisi.

| Kebutuhan P0 | Kondisi yang ditemukan | Kriteria penerimaan |
|---|---|---|
| F01 · Akun dan warung | Koneksi SQL berhasil. Saat audit, schema publik masih kosong dan publishable key lokal belum terisi. Login non-demo memberi HTTP 500. | Pada staging, akun uji dapat daftar, masuk, memuat warung, keluar, lalu masuk kembali. Dua akun uji hanya melihat warung masing-masing. |
| F02 · Data awal | Seed pada database kosong memberi ID 1 ke Banda Aceh, sedangkan seed demo mengasumsikan ID itu Semarang. Pembuatan warung demo gagal karena owner_id kosong. | Instalasi bersih dan pengulangan seed menghasilkan satu warung demo milik akun demo. Semarang dipilih lewat pasangan kode PIHPS 14/35. Harga Bandung terhubung ke wilayahnya sendiri. |
| F03 · Resep dan nota | Resep per batch, kemasan, harga pribadi, dan konfirmasi nota contoh tersedia. OCR foto asli belum terverifikasi. | Ubah jumlah porsi lalu buka kembali resep. Jumlah dan satuannya sama dengan yang disimpan. Nota contoh memerlukan konfirmasi sebelum harga berubah. Foto asli diuji terpisah jika OCR akan didemokan. |
| F04 · Kota dan komisi | Kedua kanal dapat dihitung. Komisi yang diatur 35% kembali ke 20% saat kota berubah. | Pindah Semarang → Bandung → Semarang mempertahankan menu dan komisi. Angka sesuai contoh hitung di bagian 3. Data yang hilang menghasilkan daftar bahan yang perlu dilengkapi. |
| F05 · Simulator | Dari menu kedua, simulator dapat memilih menu pertama dan mengganti harga awal dengan harga tersimpan menu tersebut. | Dari sedikitnya dua menu, buka simulator lewat harga saat ini dan lewat harga saran. ID resep serta harga awal sesuai tautan. Simulasi tidak menulis ke database. |

## 3 Aturan perhitungan harga

Untuk bahan pasar yang dikenali PIHPS, gunakan observasi positif terbaru di wilayah terpilih dalam jendela 14 hari kalender, termasuk hari perhitungan. Gunakan zona waktu Asia/Jakarta. Untuk bahan pribadi dan biaya tambahan, gunakan catatan warung yang sama di kedua kota. Pemilik bisa memeriksa kota, jumlah bahan pasar yang cocok, dan tanggal observasi tertua yang ikut dihitung.

**Modal satu porsi (H)** adalah jumlah kuantitas setiap bahan per porsi dikali harga per satuan dasar, ditambah biaya tambahan per porsi. Ubah kg dan gram, atau liter dan ml, sebelum mengalikan. Simpan presisi sampai langkah pembulatan akhir. Margin sasaran 15% adalah bagian dari harga jual. Komisi juga dihitung terhadap harga jual.

- Harga langsung = H ÷ (1 − 0,15), dibulatkan **ke atas** ke kelipatan Rp500.
- Harga pesan-antar = H ÷ (1 − 0,15 − tarif komisi), dengan pembulatan yang sama. Slider menerima komisi 0–35%, dengan nilai awal 20% pada simulasi baru.
- Potongan platform = harga pesan-antar × tarif komisi. Sisa per porsi = harga jual − H − potongan platform. Harga yang ditampilkan adalah saran berbasis biaya. Data ini belum mengukur daya beli, harga pesaing, pajak, atau promo yang ditanggung warung.

### Contoh untuk pengembangan dan QA

Angka berikut adalah fixture, sehingga kedua pengembang bisa menguji hasil yang sama tanpa menunggu harga harian. Resep memakai 1 kg ayam untuk 5 porsi dan kemasan Rp1.000 per porsi.

| Skenario | Modal | Langsung | Pesan-antar | Potongan | Sisa pesan-antar |
|---|---:|---:|---:|---:|---:|
| Semarang · ayam Rp40.000/kg · 0% | Rp9.000 | Rp11.000 | Rp11.000 | Rp0 | Rp2.000 |
| Semarang · ayam Rp40.000/kg · 20% | Rp9.000 | Rp11.000 | Rp14.000 | Rp2.800 | Rp2.200 |
| Bandung · ayam Rp50.000/kg · 20% | Rp11.000 | Rp13.000 | Rp17.000 | Rp3.400 | Rp2.600 |
| Bandung · ayam Rp50.000/kg · 35% | Rp11.000 | Rp13.000 | Rp22.000 | Rp7.700 | Rp3.300 |

Jika satu bahan wajib tidak memiliki harga valid, tahan kedua saran dan sebutkan bahan tersebut. Jika seluruh resep memakai bahan pribadi, tampilkan biaya resep di detail menu dan jelaskan bahwa simulasi lokasi membutuhkan bahan pasar. Jika PIHPS tidak dapat dijangkau, gunakan observasi lokal yang masih memenuhi jendela waktu atau tampilkan status data belum cukup.

## 4 Catatan penjualan dan etalase

### P1 Buku kas manual dan CatatKas AI

**F06 · Catat transaksi.** Pemilik memilih tanggal, tipe transaksi, menu dan jumlah untuk penjualan, kanal, harga aktual, serta tarif komisi aktual. Untuk pengeluaran, ia mengisi kategori, nilai, dan keterangan. Nilai awal boleh mengikuti simulasi, namun pengguna dapat menggantinya dengan nilai transaksi. Saat menyimpan penjualan, bekukan harga satuan, HPP, dan tarif komisi yang berlaku agar laporan lama tetap konsisten saat harga bahan berubah.

**F07 · Ringkasan usaha.** Tampilkan omzet kotor, total komisi, sisa setelah HPP dan komisi, serta pengeluaran kas yang dicatat. Periode awal 30 hari, dengan rentang tanggal terlihat. Untuk model awal, tanggal transaksi menjadi tanggal penerimaan/pembayaran kas. Pengguna menandai penjualan sebagai diterima sebelum hasilnya masuk ringkasan kas. Pisahkan arus kas dari estimasi margin agar belanja bahan yang sudah masuk HPP tidak mengurangi margin untuk kedua kalinya.

**Contoh penerimaan:** dua porsi dijual lewat aplikasi seharga Rp14.000, HPP Rp9.000 per porsi, komisi 20%. Omzet Rp28.000, komisi Rp5.600, sisa setelah HPP dan komisi Rp4.400. Jika pemilik juga mencatat pembayaran kas Rp3.000, arus kas bersih yang tercatat menjadi Rp19.400 setelah penerimaan penjualan. Perubahan resep esok hari mempertahankan angka transaksi tersebut.

**F08 · Input bahasa sehari-hari.** Kalimat “jual dua ayam geprek lewat aplikasi, empat belas ribu per porsi” menghasilkan draf. Pengguna melihat menu, jumlah, harga, kanal, tanggal, dan komisi sebelum menyimpan. Jika nama menu ambigu, minta pengguna memilih. Jika parsing gagal atau melebihi target delapan detik, pertahankan teks dan buka formulir manual. Dua kali menekan simpan untuk draf yang sama menghasilkan satu transaksi.

### P2 Etalase dan pemesanan WhatsApp

**F09 · Terbitkan menu.** Pemilik memilih menu aktif, harga publik yang telah disetujui, dan nomor WhatsApp usaha. Halaman publik menampilkan nama, harga, dan ketersediaan. Pengunjung hanya dapat melihat menu yang diterbitkan. HPP, margin, nota, data pelanggan, dan ringkasan kas hanya dapat diakses pemilik.

**F10 · Susun pesanan.** Pembeli memilih kuantitas dan melihat total. Tautan WhatsApp membawa daftar menu, kuantitas, harga, dan total ke nomor warung. Jika harga atau ketersediaan berubah, tampilkan revisi sebelum membuka WhatsApp. Membuka WhatsApp menghasilkan draf pesanan. Pemilik mengonfirmasi penerimaan sebelum mencatatnya sebagai penjualan. Pembayaran daring dan integrasi order platform di luar lingkup P0–P2.

## 5 Data dan kontrak antarpengembang

Gunakan satu aplikasi Next.js di folder takar, satu identitas warung di Supabase, dan mesin harga yang sudah ada. Klien menerima hasil yang sudah dibatasi ke warung aktif. Demo publik di /demo memakai contoh tetap dan dapat dibuka tanpa akun.

| Antarmuka | Tanggung jawab dan aturan |
|---|---|
| Resep dan biaya · tersedia | menu_items, recipe_items dan fixed_costs menyimpan resep. POST /api/menus membuat menu. GET dan PUT /api/menus/[id] membaca dan mengubah menu milik pemilik aktif. |
| Harga wilayah · tersedia | regions memetakan ID internal ke kode provinsi/kabupaten PIHPS. prices memisahkan observasi pasar dan harga belanja warung. Gunakan kode sumber untuk seed dan ID internal untuk relasi database. |
| Detail → simulator · tersedia | Tautan membawa menuId dan price. Saat pengguna datang dari tautan, pilih ID itu dan pertahankan harga awal. Saat pengguna memilih menu lain secara eksplisit, gunakan harga jual menu yang baru dipilih. ID yang tidak tersedia mengarahkan pengguna ke menu pertama. |
| Kota dan kanal · tersedia | Menu, wilayah, dan komisi menjadi masukan simulasi. Menukar wilayah mempertahankan tarif. Kontrak hasil tersedia memuat HPP, harga langsung, harga pesan-antar, potongan, sisa, dan tanggal sumber. Hasil belum lengkap memuat nama bahan yang kurang. |
| Buku kas · tersedia | Di /dashboard/kas, saveEntry menerima transaksi dan kunci unik. Server membaca HPP resep warung, menyimpan snapshot dalam cash_entries, dan memuat periode 30 hari. CatatKas menghasilkan draf yang memakai formulir yang sama. |
| Etalase · tersedia | Pemilik mengelola publikasi. /toko/[slug] hanya membaca proyeksi data publik. Pencocokan harga saat checkout memakai ID publik dan harga terbaru yang diterbitkan. |

**Handoff P0:** Orang A memberikan dua kota, dua menu, satu resep dengan harga hilang, dan hasil fixture bagian 3. Orang B menggunakan fixture yang sama untuk mengerjakan antarmuka saat staging disiapkan. Saat integrasi, kedua orang menyamakan tipe data, satuan, sumber tanggal dan status kosong. Kredensial lokal dan staging diisi lewat environment masing-masing.

## 6 Pembagian kerja dua orang

**Orang A** memegang data, akses akun, perhitungan, dan kesiapan staging. **Orang B** memegang alur pengguna, integrasi tampilan, dan uji browser. Satu orang bertanggung jawab atas hasil akhir setiap tiket; rekannya meninjau perubahan yang menyentuh batas antara data dan antarmuka. Nama anggota bisa langsung menggantikan A dan B.

| Tiket | Pemilik dan estimasi | Hasil yang diserahkan | Ketergantungan |
|---|---|---|---|
| A1 · Akun dan skema | A · 2 hari | Migrasi dapat diulang sesuai prosedur, register-user tersedia, dua akun uji terpisah, /login dan /dashboard lulus di staging. | Akses ke proyek kompetisi |
| A2 · Seed dan data kota | A · 1,5 hari | Seed bersih lalu diulang sukses, pemilik demo valid, observasi kedua kota dan kasus tanpa harga. | Fixture dapat dibuat sejak hari 1; validasi setelah A1 |
| A3 · Mesin harga dan data | A · 1 hari | Uji angka bagian 3 serta batas umur harga, kuantitas pecahan, komisi 0% dan 35%. Hasil dikirim ke B. | Fixture A2 |
| A4 · Integrasi staging | A · 0,5 hari | Build staging, koneksi harga, bukti kesehatan layanan, verifikasi variabel backend. | A1–A3, build B |
| B1 · Alur akun dan resep | B · 1 hari | Kondisi kosong, login, buat/edit menu dan konfirmasi nota; uji pada ponsel. | Mulai memakai demo; uji akun sesudah A1 |
| B2 · Perbandingan kota dan kanal | B · 1,5 hari | Komisi bertahan saat ganti kota. Kedua hasil dan informasi sumber dapat dibaca di layar 390 px. | Bisa mulai dari fixture; integrasi A3 |
| B3 · Konteks simulator | B · 1 hari | Kedua tautan membuka menu serta harga yang tepat. Memilih menu lain memuat resep yang sesuai. | Dua menu fixture A2 |
| B4 · Regresi dan demo | B · 1,5 hari | Uji P0 bersama A pada staging, bukti hasil, daftar kendala, dan naskah demo tiga menit. | B1–B3 dan A4 |

**Urutan usulan:** hari 1 sepakati kontrak dan fixture, hari 2–3 kerjakan jalur masing-masing, hari 4 gabungkan perubahan, hari 5 uji ujung-ke-ujung dan putuskan kesiapan demo. Alokasi P0 adalah 5 hari-orang per anggota. Jika akses staging terlambat, pekerjaan antarmuka tetap berjalan dengan fixture; klaim login produksi menunggu pengujian yang sebenarnya.

## 7 Pengujian dan serah terima

### Matriks penerimaan P0

| Uji | Langkah | Bukti lulus |
|---|---|---|
| T01 · Instalasi dan akun | Mulai dari proyek uji kosong, jalankan migrasi dan seed dua kali, daftar/masuk dua akun dan keluar. | Seed tidak ganda, dua kota benar, tidak ada HTTP 500, data warung terpisah. |
| T02 · Resep dan nota | Simpan resep lima porsi; edit menjadi sepuluh. Tinjau contoh nota, batalkan, lalu ulangi dan konfirmasi. | Takaran batch konsisten, biaya bahan per porsi berubah sesuai pembagi, harga nota berubah hanya setelah konfirmasi. |
| T03 · Kota dan kanal | Jalankan empat baris fixture di bagian 3 pada desktop dan ponsel. Ulangi perpindahan kota pada komisi 35%. | Semua angka sama dengan fixture. Komisi tetap 35%, ringkasan muat pada lebar 390 px. |
| T04 · Data tidak lengkap | Gunakan satu harga pasar yang melewati 14 hari dan satu bahan pribadi tanpa harga. Ulangi saat sumber pasar tidak tersedia. | Bahan yang menghambat terlihat, tidak muncul saran numerik yang berasal dari biaya parsial. Data lama menampilkan tanggalnya bila ditampilkan sebagai riwayat. |
| T05 · Simulator dan penyimpanan | Dari menu kedua, buka simulator melalui dua tautan, ubah asumsi, lalu kembali. | Nama menu dan harga awal tepat. Harga tersimpan tetap sama sesudah simulasi. Perubahan eksplisit bertahan saat dimuat ulang. |
| T06 · Staging dan degradasi | Jalankan build, lint, tes unit, lalu ulangi alur login → resep → harga di URL staging. Uji contoh nota saat Gemini tidak dikonfigurasi. | Catat SHA dan URL yang diuji. Laporkan hasil OCR foto asli dan jadwal sinkronisasi BI terpisah dari tes contoh. |

**Keputusan rilis:** A menandatangani T01, T04, serta pemeriksaan layanan pada T06. B menandatangani T02, T03, T05, serta alur browser pada T06. Tim menunda demo publik jika akun tidak dapat masuk, harga memakai kota/menu yang keliru, atau perhitungan meleset dari fixture. Simpan hasil aktual, waktu pengujian, dan commit pada tiket rilis.

### Tahap setelah demo

Untuk P1, A mengerjakan tabel transaksi, snapshot, deduplikasi dan agregasi. B mengerjakan formulir manual, konfirmasi draf AI dan ringkasan kas. Handoff pertama berupa satu transaksi contoh beserta total laporan di bagian 4. Untuk P2, A mengerjakan publikasi data dan pemeriksaan harga pesanan. B mengerjakan katalog ponsel, keranjang, dan pesan WhatsApp. Estimasi kedua tahap disusun setelah P0 diuji dengan pengguna.

**Demo tiga menit:** buka resep ayam yang sudah tersedia, tunjukkan modal dan sumbernya, ganti kota sambil mempertahankan komisi, lalu geser komisi ke 0% agar kedua harga sama. Akhiri dengan membuka simulator dari menu yang sama. PIC A menyiapkan kondisi data; PIC B membawakan alur dan mencatat pertanyaan juri.

**Tautan kerja:** [Repositori utama](https://github.com/ZoeMohamed/Labalokal) · [Daftar issue tim](https://github.com/ZoeMohamed/Labalokal/issues) · [Mesin harga per kota](https://github.com/ZoeMohamed/Labalokal/blob/main/takar/lib/calculations/harga-lokasi.ts) · [Panduan setup](https://github.com/ZoeMohamed/Labalokal/blob/main/takar/README.md).
