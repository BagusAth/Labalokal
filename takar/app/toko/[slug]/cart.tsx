"use client";
import { Minus, Plus, MessageCircle } from "lucide-react";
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
  const [busy, setBusy] = useState(false);
  const selected = store.menus.filter((m) => qty[m.id] > 0);
  const total = selected.reduce((sum, m) => sum + m.price * qty[m.id], 0);
  async function checkout() {
    setBusy(true);
    try {
      const latest = await refreshStore(slug);
      if (!latest) {
        setStore({ ...store, menus: [] });
        setMessage("Etalase sudah ditutup.");
        return;
      }
      setStore(latest);
      if (
        latest.name !== store.name ||
        latest.phone !== store.phone ||
        selected.some(
          (old) =>
            !latest.menus.some(
              (m) =>
                m.id === old.id && m.price === old.price && m.name === old.name,
            ),
        )
      ) {
        const activeIds = new Set(latest.menus.map((menu) => menu.id));
        setQty(
          Object.fromEntries(
            Object.entries(qty).filter(([id]) => activeIds.has(id)),
          ),
        );
        setMessage(
          "Etalase berubah. Periksa menu, total, dan nomor tujuan, lalu buka WhatsApp lagi.",
        );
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
      window.location.assign(
        "https://wa.me/" + latest.phone + "?text=" + encodeURIComponent(text),
      );
    } catch {
      setMessage("Harga terbaru belum dapat diperiksa. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  function updateQuantity(id: string, value: number) {
    setQty((previous) => ({
      ...previous,
      [id]: Math.max(0, Math.min(99, Math.floor(value) || 0)),
    }));
    setMessage("");
  }
  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(260px,2fr)]">
      <section className="brutal-card min-w-0 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-xl font-bold">Pilih menu</h2>
        {!store.menus.length && (
          <p className="mt-3 text-sm text-ink/70">Belum ada menu tersedia.</p>
        )}
        <ul>
          {store.menus.map((m) => (
            <li
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 py-4 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="font-semibold">{m.name}</p>
                <p className="mt-1 text-sm tabular-nums text-ink/75">
                  {formatRupiah(m.price)}
                </p>
              </div>
              <div className="quantity-control">
                <button
                  type="button"
                  aria-label={"Kurangi " + m.name}
                  disabled={busy || !qty[m.id]}
                  onClick={() => updateQuantity(m.id, qty[m.id] - 1)}
                >
                  <Minus size={15} />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  aria-label={"Jumlah " + m.name}
                  min={0}
                  max={99}
                  disabled={busy}
                  value={qty[m.id] || ""}
                  placeholder="0"
                  onChange={(e) => updateQuantity(m.id, Number(e.target.value))}
                />
                <button
                  type="button"
                  aria-label={"Tambah " + m.name}
                  disabled={busy || qty[m.id] >= 99}
                  onClick={() => updateQuantity(m.id, (qty[m.id] || 0) + 1)}
                >
                  <Plus size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="brutal-card min-w-0 bg-white p-5 sm:p-6">
        <h2 className="font-heading text-xl font-bold">Pesananmu</h2>
        {selected.length ? (
          <ul className="my-4 space-y-2 text-sm">
            {selected.map((m) => (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                <span>
                  {qty[m.id]} × {m.name}
                </span>
                <b className="shrink-0 tabular-nums">
                  {formatRupiah(qty[m.id] * m.price)}
                </b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="my-4 text-sm text-ink/70">
            Pilih jumlah porsi untuk membuat pesanan.
          </p>
        )}
        <p className="flex flex-wrap items-baseline justify-between gap-2 border-t border-dashed border-ink/30 py-4">
          Total{" "}
          <b className="font-heading text-2xl tabular-nums">
            {formatRupiah(total)}
          </b>
        </p>
        {store.menus.length > 0 && (
          <p className="mb-4 text-sm text-ink/70">
            Tujuan WhatsApp <b className="text-ink">+{store.phone}</b>. Tekan
            Kirim di WhatsApp untuk mengirim pesanan.
          </p>
        )}
        <button
          disabled={!total || busy}
          onClick={checkout}
          className="action-primary w-full"
        >
          <MessageCircle size={18} aria-hidden="true" />
          {busy ? "Memeriksa pesanan…" : "Buka WhatsApp"}
        </button>
        <p role="status" className="mt-3 text-sm empty:hidden">
          {message}
        </p>
      </section>
    </div>
  );
}
