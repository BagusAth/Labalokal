"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { tanggalIndonesia } from "@/lib/tanggal";
import Image from "next/image";
import { formatRupiah } from "@/lib/formatRupiah";
import type { ParsedItem, OcrResponsePayload } from "@/lib/ai/ocr";
import { BahanCombobox } from "@/components/menu/BahanCombobox";
import { RupiahInput } from "@/components/ui/RupiahInput";
import type { BahanTersedia, HasilCari } from "@/lib/bahan/cari";
import { normalisasiNama } from "@/lib/bahan/cari";
import type { SaranUmum } from "@/lib/bahan/katalog-pasar";
import type { RefBahan } from "@/lib/bahan/validasi";
import type { SatuanDasar } from "@/lib/units";
import { matchReceiptItem } from "@/lib/ai/match";
import { ringkasHargaNota, satuanNota, tebakSatuanDasarNota } from "@/lib/ai/receipt-units";
import { simpanTahapPanduan } from "@/lib/onboarding-client";

interface PilihanBahan {
  bahan: RefBahan;
  nama: string;
  satuanDasar: SatuanDasar;
}

interface UserPriceHistory {
  commodity_id: string;
  name: string;
  unit: string;
  price: number;
  date: string;
  source: string;
}

function temukanPilihanOtomatis(
  item: ParsedItem,
  daftar: BahanTersedia[],
): PilihanBahan | null {
  const found = daftar.find((candidate) =>
    candidate.id === item.match.matchedName ||
    (candidate.jenis === "warung" && normalisasiNama(candidate.namaTampil) === normalisasiNama(item.match.matchedName)),
  );
  return found
    ? { bahan: { jenis: found.jenis, id: found.id }, nama: found.namaTampil, satuanDasar: found.satuanDasar }
    : null;
}

export default function BelanjaPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const turAktif = searchParams.get("tur") === "3";
  const [bahan, setBahan] = useState<BahanTersedia[]>([]);
  const [saranUmum, setSaranUmum] = useState<SaranUmum[]>([]);
  const [pilihanManual, setPilihan] = useState<Record<string, PilihanBahan>>({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [items, setItems] = useState<ParsedItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [receiptHistory, setReceiptHistory] = useState<UserPriceHistory[]>([]);
  const [historyError, setHistoryError] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bila OCR selesai sebelum daftar bahan, kecocokan otomatis muncul segera
  // saat daftar tersedia. Pilihan manual selalu menang dan tidak ditimpa.
  const pilihan = useMemo(() => {
    const hasil = { ...pilihanManual };
    for (const item of items) {
      if (hasil[item.id]) continue;
      const found = temukanPilihanOtomatis(item, bahan);
      if (found) hasil[item.id] = found;
    }
    return hasil;
  }, [pilihanManual, items, bahan]);

  // 1. Ambil bahan & riwayat harga nota warung
  useEffect(() => {
    fetch("/api/bahan")
      .then((r) => r.json())
      .then((data) => {
        if (data.status === "ok") {
          setBahan(data.bahan || []);
          setSaranUmum(data.saranUmum || []);
        }
      })
      .catch(() => setErrorMsg("Daftar bahan belum bisa dibuka."));

    fetchHistory();
  }, []);

  function fetchHistory() {
    setHistoryLoading(true);
    setHistoryError(false);
    fetch("/api/prices")
      .then((r) => r.json())
      .then((data) => {
        if (data.status !== "ok" || !Array.isArray(data.prices)) throw new Error();
        setReceiptHistory(data.prices);
      })
      .catch(() => setHistoryError(true))
      .finally(() => setHistoryLoading(false));
  }

  async function processReceipt(payload: {
    imageBase64: string;
    mimeType: string;
  }) {
    setLoading(true);
    setErrorMsg(null);
    setSaveSuccess(null);
    setItems([]);
    setPilihan({});

    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 30_000);
    try {

      const res = await fetch("/api/ai/parse-nota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const data: OcrResponsePayload = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal memproses pembacaan nota.");
      }

      setItems(data.items);
      const cocok: Record<string, PilihanBahan> = {};
      for (const item of data.items) {
        const found = temukanPilihanOtomatis(item, bahan);
        if (found) cocok[item.id] = found;
      }
      setPilihan(cocok);
    } catch (err: unknown) {
      console.error("Gagal scan:", err);
      setErrorMsg(
        err instanceof Error && err.name === "AbortError"
          ? "Membaca nota terlalu lama. Coba foto yang lebih kecil dan jelas."
          : err instanceof Error ? err.message : "Terjadi kesalahan saat memproses nota.",
      );
    } finally {
      clearTimeout(deadline);
      setLoading(false);
    }
  }

  // Handle upload file dari kamera / galeri
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"].includes(file.type)) {
      setErrorMsg("Gunakan foto PNG, JPG, WEBP, HEIC, atau HEIF.");
      e.target.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 8 MB.");
      e.target.value = "";
      return;
    }

    e.target.value = "";
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setReceiptImage(result);
      const base64Data = result.split(",")[1];
      processReceipt({ imageBase64: base64Data, mimeType: file.type });
    };
    reader.onerror = () => setErrorMsg("Foto belum dapat dibuka. Pilih foto lain.");
    reader.readAsDataURL(file);
  }

  // Edit baris item di layar konfirmasi (FR-38)
  function updateItem(
    id: string,
    field: "nameRaw" | "qty" | "unit" | "totalPrice",
    value: string,
  ) {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const normalizedValue =
          field === "qty" || field === "totalPrice"
            ? value === "" ? null : Number(value)
            : value;
        const updated: ParsedItem = {
          ...it,
          [field]: normalizedValue,
        };
        // Nama, jumlah, satuan, dan total selalu dihitung ulang bersama. Dengan
        // begitu layar kg -> ons sama persis dengan payload yang diterima server.
        updated.match = matchReceiptItem(
          updated.nameRaw,
          updated.qty,
          updated.unit,
          updated.totalPrice,
        );
        return updated;
      }),
    );
  }

  function pilihUntukItem(id: string, hasil: HasilCari) {
    if (hasil.tipe === "tersedia") {
      const item = hasil.bahan;
      setPilihan((current) => ({ ...current, [id]: { bahan: { jenis: item.jenis, id: item.id }, nama: item.namaTampil, satuanDasar: item.satuanDasar } }));
      return;
    }
    const nama = hasil.tipe === "saran" ? hasil.saran.nama : hasil.nama;
    const itemNota = items.find((item) => item.id === id);
    const satuanDasar = hasil.tipe === "saran"
      ? hasil.saran.satuanDasar
      : tebakSatuanDasarNota(itemNota?.unit) ?? "kg";
    setPilihan((current) => ({ ...current, [id]: { bahan: { jenis: "baru", nama, satuanDasar }, nama, satuanDasar } }));
  }

  // Hapus baris item
  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
    setPilihan((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  // Tambah baris manual jika ada yang terlewat di nota
  function addNewItem() {
    setSaveSuccess(null);
    setErrorMsg(null);
    const newItem: ParsedItem = {
      id: `manual-${crypto.randomUUID()}`,
      nameRaw: "",
      qty: null,
      unit: null,
      totalPrice: null,
      match: {
        matchedName: "",
        isBiCommodity: false,
        standardUnit: "kg",
        normalizedQty: 0,
        pricePerUnit: 0,
      },
      isConfirmed: true,
    };
    setItems((prev) => [...prev, newItem]);
  }

  // Simpan harga hasil konfirmasi ke tabel prices di Supabase
  async function handleSavePrices() {
    if (items.length === 0) return;
    setSaving(true);
    setSaveSuccess(null);
    setErrorMsg(null);

    try {
      const belumDipilih = items.find((item) => !pilihan[item.id]);
      if (belumDipilih) throw new Error(`Hubungkan “${belumDipilih.nameRaw || "barang tanpa nama"}” ke bahan terlebih dahulu.`);
      const payloadItems = items.map((item) => {
        const selected = pilihan[item.id];
        const ringkasan = ringkasHargaNota(item.qty, item.unit, item.totalPrice, selected.satuanDasar);
        if (!ringkasan.valid) {
          throw new Error(`${ringkasan.pesan} Periksa baris “${item.nameRaw || "barang tanpa nama"}”.`);
        }
        const satuan = satuanNota(item.unit, selected.satuanDasar);
        if (!satuan) throw new Error(`Periksa satuan “${item.nameRaw || "barang tanpa nama"}”.`);
        return {
          bahan: selected.bahan,
          harga: {
            hargaKemasan: Number(item.totalPrice),
            isi: Number(item.qty),
            satuan,
          },
          sumber: item.id.startsWith("manual-") ? "manual" : "nota_ocr",
        };
      });

      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payloadItems }),
      });

      const data = await res.json();
      if (data.status === "ok") {
        setSaveSuccess(data.message || "Harga belanja tersimpan.");
        setItems([]);
        setReceiptImage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        if (turAktif) {
          await simpanTahapPanduan(4);
          router.push("/dashboard?tur=4");
          router.refresh();
          return;
        }
        fetchHistory();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErrorMsg(data.message || "Harga belanja belum tersimpan. Coba lagi.");
      }
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Harga belanja belum tersimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const totalRupiah = items.reduce((acc, curr) => acc + (Number(curr.totalPrice) || 0), 0);

  return (
    <div className="space-y-8 pb-12">
      <header>
        <h1 className="font-heading text-3xl font-bold sm:text-4xl">Nota belanja</h1>
        <p className="mt-2 text-sm text-ink/70">Periksa jumlah dan harga tiap bahan sebelum menyimpan.</p>
        {saveSuccess && <p role="status" className="mt-4 text-sm font-semibold text-accent-green">{saveSuccess}</p>}
      </header>

      {/* INPUT & PREVIEW GRID */}
      <div className={loading || errorMsg || items.length > 0 ? "grid gap-5 lg:grid-cols-12" : "max-w-xl"}>
        {/* KOLOM KIRI: AREA UPLOAD & PILIH CONTOH (5 Kolom) */}
        <div className="space-y-6 lg:col-span-5">
          <div className="bg-white p-6 brutal-card">
            <h2 className="font-heading text-lg font-bold">Foto nota</h2>
            <p className="mt-1 text-sm text-ink/70">JPG, PNG, WebP, HEIC atau HEIF · Maksimal 8 MB</p>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {/* Dropzone & Buttons */}
            <div className="mt-4 space-y-3">
              {receiptImage && <Image src={receiptImage} alt="Foto nota yang dipilih" width={480} height={320}
                unoptimized className="max-h-56 w-full rounded object-contain" />}
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading || saving}
                className="action-primary w-full">
                {receiptImage ? "Ganti foto nota" : "Ambil atau unggah foto"}
              </button>
              {items.length === 0 && !loading && <button type="button" onClick={addNewItem} className="action-secondary w-full">
                Isi barang manual
              </button>}
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: LAYAR KONFIRMASI OCR (S11) (7 Kolom) */}
        {(loading || errorMsg || items.length > 0) && <div className="space-y-6 lg:col-span-7">
          <div className="brutal-card bg-white p-6">
            <h2 className="font-heading text-xl font-bold">Barang pada nota</h2>
            {errorMsg && <p role="alert" className="mt-3 text-sm text-critical-red">{errorMsg}</p>}
            {loading ? (
              <p role="status" className="mt-3 text-sm">Membaca foto nota…</p>
            ) : items.length > 0 ? (
              /* TABEL / KARTU KONFIRMASI HASIL OCR */
              <div data-tour="receipt-review" className="mt-6 space-y-4">
                <div className="space-y-3">
                  {items.map((item, index) => {
                    const selected = pilihan[item.id];
                    const dasar = selected?.satuanDasar ?? tebakSatuanDasarNota(item.unit) ?? "kg";
                    const ringkasan = ringkasHargaNota(item.qty, item.unit, item.totalPrice, dasar);
                    return (
                    <div
                      key={item.id}
                      className="bg-white p-4 brutal-border-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-1">
                          {/* Nama Barang Asli di Nota */}
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-ink/50">
                              #{index + 1}
                            </span>
                            <input
                              type="text"
                              value={item.nameRaw}
                              onChange={(e) => updateItem(item.id, "nameRaw", e.target.value)}
                              className="font-heading font-bold text-base w-full border-b border-ink/30 focus:border-ink focus:outline-none bg-transparent"
                              aria-label="Nama barang"
                            />
                          </div>

                          <div className="pt-2 text-xs">
                            {pilihan[item.id] && (
                              <div className="mb-2 bg-bright-green/20 px-2 py-1 font-bold border border-ink">
                                Dicatat sebagai: {pilihan[item.id].nama}
                              </div>
                            )}
                            <BahanCombobox
                              daftar={bahan}
                              saranUmum={saranUmum}
                              onPilih={(hasil) => pilihUntukItem(item.id, hasil)}
                              label={pilihan[item.id] ? "Ganti bahan" : "Hubungkan ke bahan"}
                              placeholder="Ketik nama bahan"
                            />
                          </div>
                        </div>

                        {/* Tombol Hapus Baris */}
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="min-h-9 px-2 text-xs font-bold text-ink/60 underline hover:text-critical-red"
                          title="Hapus baris ini"
                        >
                          Hapus
                        </button>
                      </div>

                      <div className="mt-3 grid gap-3 border-t border-ink/10 pt-3 sm:grid-cols-2">
                        <label className="text-sm">Jumlah beli
                          <input type="number" min="0" step="any" value={item.qty ?? ""}
                            onChange={(e) => updateItem(item.id, "qty", e.target.value)}
                            className="brutal-border mt-1 block w-full bg-cream-surface p-2" />
                        </label>
                        <label className="text-sm">Satuan
                          <input value={item.unit ?? ""} placeholder="kg, ons, liter…"
                            onChange={(e) => updateItem(item.id, "unit", e.target.value)}
                            className="brutal-border mt-1 block w-full bg-cream-surface p-2" />
                        </label>
                        <label className="text-sm">Total bayar
                          <RupiahInput value={item.totalPrice ?? ""} min={1}
                            onValueChange={(value) => updateItem(item.id, "totalPrice", String(value))}
                            wrapperClassName="mt-1" className="brutal-border bg-cream-surface p-2" />
                        </label>
                        {ringkasan.valid && <p className="self-end py-2 text-sm">
                          Harga satuan <strong>{formatRupiah(ringkasan.hargaPerDasar)}/{ringkasan.label}</strong>
                        </p>}
                      </div>
                      {!ringkasan.valid && selected && (
                        <p className="mt-2 font-mono text-[10px] font-bold text-critical-red">
                          {ringkasan.pesan}
                        </p>
                      )}
                    </div>
                    );
                  })}
                </div>

                {/* Tombol Tambah Baris Manual */}
                <button
                  type="button"
                  onClick={addNewItem}
                  className="w-full border-2 border-dashed border-ink p-2.5 font-heading text-xs font-bold text-ink/70 hover:bg-white hover:text-ink transition-colors"
                >
                  Tambah barang
                </button>

                {/* Total Ringkasan Nota */}
                <div className="flex items-center justify-between border-t-2 border-ink pt-4 font-heading">
                  <div>
                    <span className="text-xs text-ink/60 block font-mono">TOTAL NOTA BELANJA</span>
                    <strong className="text-xl">{items.length} Macam Barang</strong>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-2xl font-black text-ink">
                      {formatRupiah(totalRupiah)}
                    </span>
                  </div>
                </div>

                {/* Tombol Final Simpan */}
                <button
                  data-tour="receipt-save"
                  type="button"
                  onClick={handleSavePrices}
                  disabled={saving}
                  className="action-primary mt-2 w-full"
                >
                  {saving
                    ? "Menyimpan..."
                    : "Simpan Harga Belanja"}
                </button>
              </div>
            ) : null}
          </div>
        </div>}
      </div>

      {/* Riwayat belanja warung */}
      <section className="bg-white p-6 sm:p-8 brutal-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-ink pb-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold">
              Riwayat harga belanja
            </h2>
            <p className="text-xs text-ink/70">
              Harga dari nota terakhir akan dipakai lebih dulu agar hitungan modal sesuai belanja warungmu.
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="brutal-btn bg-cream px-3 py-1.5 font-mono text-xs font-bold"
          >
            Muat Ulang
          </button>
        </div>

        {historyLoading ? (
          <div className="py-8 text-center font-mono text-xs">Menyiapkan riwayat belanja...</div>
        ) : historyError ? (
          <p role="alert" className="mt-4 text-sm">Riwayat belum dapat dimuat. Coba muat ulang.</p>
        ) : receiptHistory.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {receiptHistory.map((rec, i) => (
              <div key={i} className="bg-cream p-3 brutal-border-2 flex justify-between items-center">
                <div>
                  <strong className="font-heading text-sm block">{rec.name}</strong>
                  <span className="font-mono text-[11px] text-ink/70">
                    {tanggalIndonesia(rec.date)}
                  </span>
                </div>
                <div className="text-right">
                  <strong className="font-mono text-base">
                    {formatRupiah(rec.price)}
                  </strong>
                  <span className="block font-mono text-[10px] text-ink/60">/{rec.unit}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 bg-cream p-6 text-center font-mono text-xs text-ink/70 brutal-border-2">
            Belum ada harga belanja tersimpan.
          </div>
        )}
      </section>
    </div>
  );
}
