"use client";
import { useState } from "react";
import { formatRupiah } from "@/lib/formatRupiah";
import { refreshStore } from "./actions";

type Store = {
  name: string;
  phone: string;
  menus: { id: string; name: string; price: number }[];
};
export function Cart({ slug, initial }: { slug: string; initial: Store }) {
  const [store, setStore] = useState(initial);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = store.menus.filter((m) => qty[m.id] > 0);
  const total = selected.reduce((sum, m) => sum + m.price * qty[m.id], 0);
  async function checkout() {
    setBusy(true);
    setUrl("");
    try {
      const latest = await refreshStore(slug);
      if (!latest) {
        setStore({ ...store, menus: [] });
        setMessage("Etalase sudah ditutup.");
        return;
      }
      setStore(latest);
      if (
        latest.phone !== store.phone ||
        selected.some(
          (old) =>
            !latest.menus.some(
              (m) =>
                m.id === old.id && m.price === old.price && m.name === old.name,
            ),
        )
      ) {
        setMessage("Etalase berubah. Periksa kembali isi dan total pesanan.");
        return;
      }
      const lines = selected.map(
        (m) => qty[m.id] + " × " + m.name + " @ " + formatRupiah(m.price),
      );
      const text = [
        "Halo " + latest.name + ", saya ingin memesan",
        ...lines,
        "Total " + formatRupiah(total),
      ].join("\n");
      setUrl(
        "https://wa.me/" + latest.phone + "?text=" + encodeURIComponent(text),
      );
      setMessage("Draf siap. Kirim pesanan melalui WhatsApp.");
    } catch {
      setMessage("Harga terbaru belum dapat diperiksa. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="brutal-card space-y-4 bg-white p-5">
      <h2 className="font-bold">Pesan menu</h2>
      {!store.menus.length && <p>Belum ada menu tersedia.</p>}
      {store.menus.map((m) => (
        <label
          key={m.id}
          className="flex items-center justify-between gap-3 border-b py-2"
        >
          {m.name} · {formatRupiah(m.price)}
          <input
            type="number"
            aria-label={"Jumlah " + m.name}
            min={0}
            max={99}
            disabled={busy}
            value={qty[m.id] || ""}
            placeholder="0"
            className="w-20 p-2 brutal-border-2"
            onChange={(e) => {
              setQty({
                ...qty,
                [m.id]: Math.min(
                  99,
                  Math.max(0, Math.floor(Number(e.target.value) || 0)),
                ),
              });
              setUrl("");
              setMessage("");
            }}
          />
        </label>
      ))}
      <p className="font-bold">Total {formatRupiah(total)}</p>
      <button
        disabled={!total || busy}
        onClick={checkout}
        className="brutal-btn bg-warning-yellow p-3 disabled:opacity-50"
      >
        Periksa pesanan
      </button>
      <p role="status">{message}</p>
      {url && (
        <a className="block underline font-bold" href={url}>
          Buka WhatsApp
        </a>
      )}
    </section>
  );
}
