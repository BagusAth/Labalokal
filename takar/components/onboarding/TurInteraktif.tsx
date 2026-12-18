"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { selesaikanPanduan, simpanTahapPanduan } from "@/lib/onboarding-client";

import { tahapPanduan } from "@/lib/onboarding";

export function TurInteraktif() {
  const pathname = usePathname();
  const query = useSearchParams();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const step = tahapPanduan.findIndex((item, index) => item.path === pathname && query.get("tur") === String(index + 1));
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
    <aside aria-label="Panduan awal" className="mb-5 rounded-xl border border-accent-green/30 bg-brand-tint p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-sm font-semibold text-brand-green">Panduan awal · Langkah {step + 1} dari {tahapPanduan.length}</p>
        {step < 3 && <button type="button" disabled={busy} onClick={close} className="min-h-11 text-sm font-semibold text-brand-green underline">Jeda panduan</button>}
      </div>
      <ol aria-label="Tahap pengaturan warung" className="my-3 grid grid-cols-4 gap-1.5">
        {tahapPanduan.map((item, i) => <li key={item.path} aria-current={i === step ? "step" : undefined}
          className={`border-t-4 pt-1 text-xs ${i <= step ? "border-brand-green font-semibold text-brand-green" : "border-ink/20 text-ink/70"}`}>
          <span className="sr-only">{i < step ? "Selesai. " : ""}</span>{item.singkat}
        </li>)}
      </ol>
      <p className="font-heading text-lg font-bold">{tahapPanduan[step].judul}</p>
      <p className="mt-1 max-w-2xl text-sm">{tahapPanduan[step].petunjuk}</p>
      {step >= 2 && <button type="button" disabled={busy} onClick={advance} className={step === 2 ? "mt-2 min-h-11 text-sm font-semibold text-accent-green underline" : "action-primary mt-3"}>
        {busy ? "Menyimpan…" : step === 2 ? "Lewati nota dan lihat ringkasan" : "Selesaikan panduan"}
      </button>}
      {error && <p role="alert" className="text-sm text-critical-red">{error}</p>}
    </aside>
  );
}
