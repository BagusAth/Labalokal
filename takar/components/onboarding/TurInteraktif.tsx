"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { selesaikanPanduan, simpanTahapPanduan } from "@/lib/onboarding-client";

const steps = [
  { path: "/dashboard/pengaturan", label: "Nama dan lokasi warung" },
  { path: "/dashboard/menu/tambah", label: "Resep pertama" },
  { path: "/dashboard/belanja", label: "Nota belanja" },
  { path: "/dashboard", label: "Ringkasan warung" },
];

export function TurInteraktif() {
  const pathname = usePathname();
  const query = useSearchParams();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const step = steps.findIndex((item, index) => item.path === pathname && query.get("tur") === String(index + 1));
  if (step < 0) return null;

  function close() {
    const params = new URLSearchParams(query);
    params.delete("tur");
    router.replace(params.size ? pathname + "?" + params : pathname, { scroll: false });
  }

  async function advance() {
    setBusy(true);
    setError("");
    try {
      if (step === 2) {
        await simpanTahapPanduan(4);
        router.push("/dashboard?tur=4");
      } else {
        await selesaikanPanduan();
        close();
      }
      router.refresh();
    } catch {
      setError("Progres belum tersimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside aria-label="Panduan awal" className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-ink/15 pb-3 text-sm">
      <p className="mr-auto">Langkah {step + 1} dari 4 · <strong>{steps[step].label}</strong></p>
      {step >= 2 && <button type="button" disabled={busy} onClick={advance} className="min-h-11 font-semibold text-accent-green underline">
        {step === 2 ? "Lewati nota" : "Selesaikan panduan"}
      </button>}
      <button type="button" disabled={busy} onClick={close} className="min-h-11 underline">Tutup panduan</button>
      {error && <p role="alert" className="w-full text-critical-red">{error}</p>}
    </aside>
  );
}
