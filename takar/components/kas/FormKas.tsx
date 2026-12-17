"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { parseEntry, saveEntry } from "@/app/dashboard/kas/actions";
import type { EntryInput } from "@/lib/kas/ledger";

type Menu = { id: string; name: string; price: number };
type Initial = { menu?: string; harga: number; komisi: number; antar: boolean };
const field = "mt-1 block w-full bg-cream p-2 brutal-border-2";

export function FormKas({
  today,
  canParseNote,
  menus,
  initial,
}: {
  today: string;
  canParseNote: boolean;
  menus: Menu[];
  initial: Initial;
}) {
  const menu = menus.find((m) => m.id === initial.menu) ?? menus[0];
  const [draft, setDraft] = useState<EntryInput>({
    kind: "sale",
    date: today,
    menuId: menu?.id ?? "",
    label: "",
    quantity: 1,
    channel: initial.antar ? "antar" : "langsung",
    fee: initial.komisi || 0,
    price: initial.harga > 0 ? initial.harga : (menu?.price ?? 0),
  });
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef<string | null>(null);
  const router = useRouter();

  function edit(values: Partial<EntryInput>) {
    setDraft((old) => ({ ...old, ...values }));
    setConfirmed(false);
    request.current = null;
  }
  async function parse() {
    setBusy(true);
    try {
      const result = await parseEntry(note);
      if (result.draft) edit(result.draft);
      setMessage(
        result.error ?? "Periksa draf dan lengkapi angka sebelum menyimpan.",
      );
    } catch {
      setMessage("Gagal membaca catatan. Formulir manual tetap tersedia.");
    } finally {
      setBusy(false);
    }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!confirmed || busy) return;
    setBusy(true);
    request.current ??= crypto.randomUUID();
    try {
      const result = await saveEntry(request.current, draft);
      if (result.error) {
        setMessage(result.error);
        return;
      }
      setMessage("Transaksi tersimpan.");
      request.current = null;
      setConfirmed(false);
      setNote("");
      router.refresh();
    } catch {
      setMessage("Penyimpanan belum terkonfirmasi. Coba simpan lagi.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="catat-transaksi" className="scroll-mt-24 brutal-card bg-white p-5 sm:p-6">
      <h2 className="font-heading text-xl font-bold">Catat transaksi</h2>
      <fieldset disabled={busy} className="space-y-4">
        {canParseNote && <details className="my-3">
          <summary className="cursor-pointer font-bold">
            Isi dari catatan transaksi
          </summary>
          <label>
            Catatan transaksi
            <textarea
              className={field}
              maxLength={800}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="my-2 underline"
            disabled={!note.trim()}
            onClick={parse}
          >
            Buat draf
          </button>
        </details>}
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label>
            Jenis transaksi
            <select
              className={field}
              value={draft.kind}
              onChange={(e) =>
                edit({
                  kind: e.target.value as EntryInput["kind"],
                  price: e.target.value === "expense" ? 0 : (menu?.price ?? 0),
                  menuId: menu?.id ?? "",
                })
              }
            >
              <option value="sale">Penjualan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </label>
          <label>
            Tanggal transaksi
            <input
              className={field}
              type="date"
              max={today}
              required
              value={draft.date}
              onChange={(e) => edit({ date: e.target.value })}
            />
          </label>
          {draft.kind === "sale" ? (
            <>
              <label>
                Menu terjual
                <select
                  className={field}
                  required
                  value={draft.menuId}
                  onChange={(e) =>
                    edit({
                      menuId: e.target.value,
                      price:
                        menus.find((m) => m.id === e.target.value)?.price ?? 0,
                    })
                  }
                >
                  <option value="">Pilih menu</option>
                  {menus.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Jumlah porsi
                <input
                  className={field}
                  type="number"
                  min={1}
                  max={10000}
                  required
                  value={draft.quantity || ""}
                  onChange={(e) => edit({ quantity: Number(e.target.value) })}
                />
              </label>
              <label>
                Kanal
                <select
                  className={field}
                  value={draft.channel}
                  onChange={(e) =>
                    edit({ channel: e.target.value as EntryInput["channel"] })
                  }
                >
                  <option value="langsung">Langsung</option>
                  <option value="antar">Pesan-antar</option>
                </select>
              </label>
              {draft.channel === "antar" && (
                <label>
                  Komisi aktual (%)
                  <input
                    className={field}
                    type="number"
                    step="0.01"
                    min={0}
                    max={100}
                    required
                    value={draft.fee}
                    onChange={(e) => edit({ fee: Number(e.target.value) })}
                  />
                </label>
              )}
            </>
          ) : (
            <label>
              Kategori dan keterangan
              <input
                className={field}
                required
                maxLength={180}
                value={draft.label}
                onChange={(e) => edit({ label: e.target.value })}
              />
            </label>
          )}
          <label>
            {draft.kind === "sale"
              ? "Harga aktual per porsi (Rp)"
              : "Nilai pengeluaran (Rp)"}
            <input
              className={field}
              type="number"
              min={1}
              max={1000000000}
              required
              value={draft.price || ""}
              onChange={(e) => edit({ price: Number(e.target.value) })}
            />
          </label>
          <label className="sm:col-span-2">
            <input
              required
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />{" "}
            {draft.kind === "sale"
              ? "Pembayaran sudah diterima"
              : "Pengeluaran sudah dibayar"}
          </label>
          <button
            disabled={!confirmed}
            className="brutal-btn bg-warning-yellow p-3 font-bold disabled:opacity-50"
          >
            {busy ? "Memproses…" : "Simpan transaksi"}
          </button>
        </form>
      </fieldset>
      <p className="mt-2" role="status">
        {message}
      </p>
    </section>
  );
}
