"use server";

import { revalidatePath } from "next/cache";
import { getCurrentBusinessId, queryAppDb } from "@/lib/auth/context";
import { getDbMenuDetail, getDbMenus } from "@/lib/services/menu-engine";
import { hariIniJakarta } from "@/lib/tanggal";
import { uuidPattern, validEntry, type EntryInput } from "@/lib/kas/ledger";
import { GEMINI_MODELS } from "@/lib/ai/client";
import { enforceOcrRateLimit } from "@/lib/ai/rate-limit";

export async function saveEntry(key: string, draft: EntryInput) {
  const business = await getCurrentBusinessId();
  if (!uuidPattern.test(key) || !validEntry(draft, hariIniJakarta()))
    return {
      error: "Periksa tanggal, jumlah, harga dan keterangan transaksi.",
    };
  const sale = draft.kind === "sale";
  const menu = sale ? await getDbMenuDetail(draft.menuId) : null;
  if (
    sale &&
    (!menu ||
      menu.status === "diistirahatkan" ||
      !menu.recipeRows?.length ||
      menu.bahanTanpaHarga)
  ) {
    return { error: "Pilih menu aktif dengan resep dan harga bahan lengkap." };
  }
  await queryAppDb(
    `insert into cash_entries (business_id,request_id,entry_date,kind,label,menu_id,channel,quantity,unit_price,unit_cost,fee_pct)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict (business_id,request_id) do nothing`,
    [
      business,
      key,
      draft.date,
      draft.kind,
      menu?.name ?? draft.label.trim(),
      menu?.id ?? null,
      sale ? draft.channel : "langsung",
      sale ? draft.quantity : 1,
      draft.price,
      menu?.modal ?? 0,
      sale && draft.channel === "antar" ? draft.fee : 0,
    ],
  );
  revalidatePath("/dashboard/kas");
  revalidatePath("/dashboard");
  return { error: null };
}

export async function parseEntry(
  text: string,
): Promise<{ draft?: Partial<EntryInput>; error?: string }> {
  const business = await getCurrentBusinessId();
  const key = process.env.GEMINI_API_KEY_NEXT || process.env.GEMINI_API_KEY;
  if (!key)
    return { error: "AI belum diaktifkan. Isi formulir manual di bawah." };
  if (typeof text !== "string" || !text.trim() || text.length > 800)
    return { error: "Tulis satu transaksi, maksimal 800 karakter." };
  const { menus } = await getDbMenus();
  const names = menus
    .filter((m) => m.status !== "diistirahatkan")
    .map((m) => m.name);
  try {
    await enforceOcrRateLimit(business);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODELS[0]}:generateContent`,
      {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  "Ekstrak satu transaksi dari catatan. Keluarkan JSON dengan kind (sale atau expense), label (nama menu persis atau kategori pengeluaran), date (YYYY-MM-DD, hari ini di Jakarta " +
                  hariIniJakarta() +
                  "), quantity, price (harga per porsi atau nilai pengeluaran), channel (antar atau langsung), fee (persen). Gunakan null untuk nilai yang tidak disebutkan atau menu ambigu. Daftar menu: " +
                  JSON.stringify(names),
              },
            ],
          },
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0,
          },
        }),
      },
    );
    if (!res.ok) throw new Error();
    const data = await res.json();
    const v = JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
    if (!v || !["expense", "sale"].includes(v.kind)) throw new Error();
    const matched = menus.filter((m) => m.name === v.label);
    return {
      draft: {
        kind: v.kind,
        date:
          typeof v.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.date)
            ? v.date
            : hariIniJakarta(),
        label: typeof v.label === "string" ? v.label.slice(0, 180) : "",
        menuId: matched.length === 1 ? matched[0].id : "",
        quantity: Number.isInteger(v.quantity) ? v.quantity : 0,
        price: Number.isSafeInteger(v.price) ? v.price : 0,
        channel: v.channel === "antar" ? "antar" : "langsung",
        fee: Number.isFinite(v.fee) ? v.fee : 0,
      },
    };
  } catch {
    return {
      error:
        "AI belum dapat membaca catatan. Teks tetap tersedia untuk diisi manual.",
    };
  }
}
