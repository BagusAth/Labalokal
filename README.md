# LabaLokal

Berapa harga jual satu porsi jika warungmu belanja di kota lain? Di **Daftar Menu → pilih menu → Harga jual per kota**, pilih kota untuk menghitung modal resepmu memakai harga bahan PIHPS setempat. Bahan pribadi dan biaya tambahan mengikuti catatan warung.

Geser komisi aplikasi (0–35%) untuk membandingkan harga jual langsung dan pesan-antar serta melihat sisa per porsi setelah komisi. Saran harga menargetkan margin 15% dan dibulatkan ke atas per Rp 500. Jika harga bahan pasar dalam 14 hari terakhir belum lengkap, aplikasi menunjukkan bahan yang masih perlu data. Menekan **Hitung harga** juga memeriksa PIHPS bila data lokal belum lengkap.

[Coba demo tanpa akun](https://labalokal.vercel.app/demo) · [Brief TECHCOMFEST, skenario demo dan pembagian kerja](docs/13-TECHCOMFEST-2027.md)

**Dokumen tim:** [PRD gabungan dan pembagian kerja dua orang](docs/12-PRD-LabaLokal.md) · [Unduh versi Word](docs/12-PRD-LabaLokal.docx)

## Fitur

| Fitur | Yang didapat pemilik warung | Halaman |
|---|---|---|
| **Demo tanpa akun** | Bandingkan harga di Semarang dan Bandung dengan satu resep contoh | `/demo` |
| **Buku kas dan CatatKas AI** | Isi penjualan atau pengeluaran, periksa draf AI bila tersedia, lalu konfirmasi pembayaran | `/dashboard/kas` |
| **Ringkasan usaha** | Omzet, komisi, sisa setelah HPP, pengeluaran dan arus kas selama 30 hari | `/dashboard` |
| **Etalase WhatsApp** | Terbitkan harga pilihan dan bagikan keranjang yang memeriksa harga sebelum membuat draf WhatsApp | `/dashboard/etalase` dan `/toko/[slug]` |
| **Resep sekali masak** | Tulis "2 kg ayam jadi 8 porsi"; LabaLokal yang membagi per porsi | `/dashboard/menu/tambah` |
| **Bahan apa saja** | Ketik bahan pasar atau bahan sendiri seperti saus sambal, termasuk kemasan grosir | `/dashboard/menu/tambah` |
| **Bahan penyebab** | Rincian modal per bahan, sumber harganya, dan bahan yang menggerus untung | `/dashboard/menu/[id]` |
| **Harga jual per kota** | Bandingkan biaya dan saran harga berbasis PIHPS di kota pilihan | `/dashboard/menu/[id]` |
| **Analisis harga kompetitor** | Masukkan varian menu dan harga pesan-antar. Model pencocokan nama menu (TF-IDF dan k-nearest neighbors) menghitung acuan dari menu sejenis di kota pilihan dan menunjukkan selisih terhadap rentang yang teramati. Berjalan di browser. | Demo dan detail menu, di bagian peta |
| **Peta harga kompetitor** | Lihat harga pesan-antar per cabang, isi paket, tanggal pemeriksaan dan sumber menu. Cakupan awal meliputi ayam geprek dan nasi goreng di Semarang dan Bandung. | `/demo#peta-kompetitor` dan detail menu |
| **Saran harga jual** | Harga jual baru yang disarankan, bisa dipakai dengan satu tombol | `/dashboard/menu/[id]` |
| **Peringatan harian** | Paling banyak tiga peringatan sehari, hanya untuk menu yang perlu dilihat | `/dashboard` |
| **Foto nota belanja** | AI membaca nota; pemilik memeriksa dulu sebelum harga disimpan | `/dashboard/belanja` |
| **Coba perubahan harga** | "Kalau ayam naik 30%, untungku jadi berapa?" | `/dashboard/simulator` |
| **Panduan awal** | Tur 4 langkah untuk warung baru | dashboard |
| **Kota acuan harga** | Pilih kota yang harga pasarnya dipakai | `/dashboard/pengaturan` |

## Menerima pesanan lewat WhatsApp

1. Di **Etalase WhatsApp**, isi alamat etalase dan nomor WhatsApp aktif milik warung. Pilih menu, periksa harga publik, lalu tekan **Simpan etalase**.
2. Tekan **Coba nomor WhatsApp** untuk memeriksa tujuan. Bagikan alamat dari **Lihat etalase publik** kepada pembeli.
3. Pembeli memilih jumlah porsi lalu menekan **Buka WhatsApp**. LabaLokal memeriksa kembali nomor, ketersediaan, dan harga. Jika ada perubahan, pembeli memeriksa pesanan sekali lagi.
4. Pembeli menekan **Kirim** di WhatsApp. Setelah menerima pembayaran, pemilik mencatat penjualan di **Buku kas**.

## Cara kerja

```
Bank Indonesia (PIHPS) ── cron 13:30 WIB ──▶ /api/cron/harian ──▶ Supabase Postgres
                                                                   harga · resep · riwayat · peringatan
Pemilik warung ──▶ Next.js 16 di Vercel (region bom1) ────────────▶ (RLS: satu akun, satu warung)
                        │
                        ├──▶ Gemini Flash — membaca foto nota dan catatan transaksi
                        └──▶ Supabase Edge Function register-user — pendaftaran akun
```

Modal, untung, bahan penyebab, dan peringatan dihitung oleh kode biasa di
[`takar/lib/margin.ts`](takar/lib/margin.ts), bukan oleh AI. AI membaca foto nota dan mengubah catatan transaksi menjadi draf. Pemilik memeriksa hasil sebelum menyimpan.

| Lapisan | Pilihan |
|---|---|
| Aplikasi dan API | Next.js 16 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS; grafik digambar dengan SVG tanpa pustaka tambahan |
| Database dan akun | Supabase: Postgres dengan RLS, Auth, Edge Function |
| Penjadwalan | Vercel Cron |
| AI | Gemini Flash (Google AI Studio) |


---

## Untuk developer

### Struktur repositori

```text
.
├── takar/            Aplikasi Next.js (Root Directory di Vercel)
│   ├── app/          Halaman dan API route
│   ├── components/   Komponen antarmuka
│   ├── lib/          Mesin hitung, layanan data, integrasi BI dan Gemini, autentikasi
│   ├── tests/        Uji unit, dijalankan lewat npm test
│   ├── scripts/      Seed data, cek database, QA browser
│   └── vercel.json   Region fungsi dan jadwal cron
├── db/supabase/      Migrasi SQL berurutan dan skrip verifikasi — acuan skema yang berlaku
├── supabase/         Konfigurasi Supabase CLI dan Edge Function register-user
├── docs/             Dokumen produk, arsitektur, SRS, UX, dan AI
├── design/           Brief dan panduan desain, kanvas eksplorasi antarmuka
└── package.json      Pintasan perintah yang meneruskan ke takar/
```

`db/schema.sql` adalah skema awal dan sudah tidak sinkron dengan migrasi. Gunakan
`db/supabase/` sebagai acuan.

### Menjalankan secara lokal

Butuh Node.js 24.

```bash
cp takar/.env.example takar/.env.local
npm ci --prefix takar
npm run dev
```

Buka <http://localhost:3000>. Pengguna yang belum masuk diarahkan ke `/login`.

<details>
<summary><b>Variabel environment</b></summary>

| Variabel | Keterangan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Isi dengan konfigurasi browser proyek Supabase kompetisi |
| `DATABASE_URL` | Transaction pooler Supabase, port `6543` |
| `GEMINI_API_KEY` | Foto nota dan draf CatatKas |
| `GEMINI_API_KEY_NEXT` | Opsional, hanya saat merotasi kunci |
| `CRON_SECRET` | String acak minimal 16 karakter; dipakai Vercel Cron |
| `TAKAR_DEMO_MODE`, `TAKAR_DEMO_BUSINESS_ID` | `true` hanya untuk presentasi lokal dengan data seed; produksi wajib `false` |

Nilai rahasia dibagikan lewat password manager tim. Jangan kirim lewat chat dan jangan
commit `.env.local`.

</details>

### Database

Gunakan connection string admin untuk migrasi, bukan kredensial browser.

<details>
<summary><b>Urutan migrasi dan verifikasi</b></summary>

```bash
db_url="postgresql://..."

psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/01_migration.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/03_security_alignment.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/04_integrity_alignment.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/05_resep_efektif.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/06_security_and_price_provenance.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/06_ai_ocr_hardening.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/06_timezone_jakarta.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/07_bahan_warung.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/08_bi_semarang_repair.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/09_onboarding_panduan.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -1 -f db/supabase/10_buku_kas_etalase.sql

# Uji skema, zona waktu, constraint, privilege, view, dan isolasi antarwarung.
psql "$db_url" -X -v ON_ERROR_STOP=1 -f db/supabase/05_verify.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 -f db/supabase/07_verify.sql
```

- `07_rollback.sql` hanya dipakai bila akses katalog dari migrasi 07 perlu dibatalkan.
- `02_queries.sql` adalah catatan kueri dari tahap perancangan dan tidak dijalankan.

</details>

Isi data awal dari folder `takar`:

```bash
npx tsx scripts/seed-regions.ts   # 110 kota/kabupaten BI
# Opsional untuk database demo, setelah akun khusus didaftarkan
LABALOKAL_DEMO_EMAIL=demo@example.com npx tsx scripts/seed.ts
```

### Pendaftaran akun

Formulir daftar memanggil Edge Function `register-user`, yang membuat akun tanpa
verifikasi email. Tanpa fungsi ini, pendaftaran gagal.

```bash
supabase functions deploy register-user --project-ref <PROJECT_REF>
```

[`supabase/config.toml`](supabase/config.toml) mematikan pemeriksaan JWT untuk fungsi
ini. Fungsi membaca `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS`, dan
`SUPABASE_SECRET_KEYS` dari environment Supabase.

### Deploy

Hubungkan repository ke Vercel dengan Production Branch `main` dan Root Directory
`takar`. Isi environment dari `takar/.env.example`. Cron `/api/cron/harian` berjalan
setiap hari pukul 06:30 UTC (13:30 WIB), dengan `CRON_SECRET` sebagai bearer token.
Panduan lengkap ada di [takar/README.md](takar/README.md#deployment-vercel).

### Pengujian

```bash
npm test            # 10 rangkaian uji: margin, tanggal, bahan, biaya, prioritas, ocr, bi, rupiah, onboarding, kas
npm run lint
npm run build
npm run db:check    # koneksi dan isi database; butuh DATABASE_URL
```

QA browser end-to-end ada di [`takar/scripts/qa-browser.mjs`](takar/scripts/qa-browser.mjs);
cara menjalankannya ada di [takar/README.md](takar/README.md#qa-browser).

### Dua aturan yang tidak boleh dilanggar

**[BR-04](docs/06-SRS.md) — bahan penyebab** dihitung dari **kontribusi rupiah**, bukan
persentase kenaikan. Kalau ini salah, LabaLokal jadi aplikasi harga pangan biasa.

**[FR-09](docs/06-SRS.md) — resep berbasis sekali masak.** Tanya *"sekali masak habis
2 kg ayam, jadi 8 porsi"* — **jangan pernah** meminta takaran per porsi. Pemilik warung
tahu angka pertama; dia tidak tahu yang kedua.

---

## Sumber data

| Sumber | Isi | Akses |
|---|---|---|
| [BI Hargapangan (PIHPS)](https://www.bi.go.id/hargapangan) | 21 varian komoditas, harian, pasar tradisional, 110 kota/kabupaten | Tanpa autentikasi |
| Gemini Flash | Membaca foto nota dan draf CatatKas | API key |

Acuan bawaan adalah Kota Semarang (provinsi `14`, kota `35` pada referensi BI). Sumber
lain (SiHati Jateng, SP2KP, Bapanas) sudah dicek dan tidak dipakai; rinciannya serta
jebakan endpoint BI, termasuk format tanggal `MM/DD/YYYY`, ada di
[02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md).

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [docs/01-PRODUCT.md](docs/01-PRODUCT.md) | Why/How/What, posisi vs POS dan kalkulator, segmentasi, peran AI |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Arsitektur, ER diagram, kontrak API, jebakan endpoint BI |
| [docs/03-TEAM.md](docs/03-TEAM.md) | Pembagian peran dan kepemilikan file |
| [docs/04-EXECUTION.md](docs/04-EXECUTION.md) | Ruang lingkup bertahap, timeline, skrip video, Q&A, risiko |
| [docs/05-PRD.md](docs/05-PRD.md) | Persona, job stories, prioritas fitur, metrik |
| [docs/06-SRS.md](docs/06-SRS.md) | Aturan bisnis, kebutuhan fungsional dan non-fungsional |
| [docs/07-UX.md](docs/07-UX.md) | Persona, prinsip teks, rancangan layar, simulasi friksi |
| [docs/08-AI-USECASE.md](docs/08-AI-USECASE.md) | Peran AI per fitur dan yang sengaja bukan AI |
| [docs/09-CARA-PAKAI.md](docs/09-CARA-PAKAI.md) | Penjelasan untuk pemilik warung, tanpa istilah teknis |
| [docs/10-AI-VALIDATION.md](docs/10-AI-VALIDATION.md) | Rencana validasi AI dan kriteria lolos |
| [docs/11-PLAN-INPUT-BAHAN.md](docs/11-PLAN-INPUT-BAHAN.md) | Rencana perubahan input bahan tanpa dropdown |
| [docs/AI-PROCESS.md](docs/AI-PROCESS.md) | Catatan pemakaian AI tools selama pengembangan |
| [design/BRIEF.md](design/BRIEF.md) · [design/GUIDELINE.md](design/GUIDELINE.md) | Brief dan panduan visual |
