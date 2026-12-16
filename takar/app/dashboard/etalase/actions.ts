"use server";

import { revalidatePath } from "next/cache";
import { getCurrentBusinessId, withAppTransaction } from "@/lib/auth/context";
import { validSlug } from "@/lib/etalase/public";

export async function publishStore(previous: string, form: FormData) {
  const business = await getCurrentBusinessId();
  const slug = String(form.get("slug") ?? "")
    .toLowerCase()
    .trim();
  const inputPhone = String(form.get("phone") ?? "")
    .trim()
    .replace(/[\s().-]/g, "");
  const phone = inputPhone.startsWith("00")
    ? inputPhone.slice(2)
    : inputPhone.replace(/^0/, "62").replace(/^\+/, "");
  if (!validSlug.test(slug))
    return "Alamat etalase perlu 3–60 karakter berupa huruf kecil, angka, atau tanda hubung.";
  if (
    !/^[1-9][0-9]{7,14}$/.test(phone) ||
    !/^(?:\+|00)?[0-9]+$/.test(inputPhone)
  )
    return "Masukkan nomor WhatsApp aktif dengan awalan 08 atau kode negara.";
  const selected = new Set(form.getAll("menu").map(String));
  try {
    await withAppTransaction(async (query) => {
      await query(
        "update businesses set store_slug=$1,store_phone=$2 where id=$3",
        [slug, phone, business],
      );
      const { rows } = await query<{ id: string }>(
        "select id from menu_items where business_id=$1 and active for update",
        [business],
      );
      for (const id of selected) {
        const price = Number(form.get("price-" + id));
        if (
          !rows.some((r) => r.id === id) ||
          !Number.isSafeInteger(price) ||
          price <= 0 ||
          price > 1e9
        )
          throw new Error("invalid-selection");
      }
      await query(
        "update menu_items set published=false,published_price=null where business_id=$1 and published",
        [business],
      );
      for (const id of selected)
        await query(
          "update menu_items set published=true,published_price=$1 where id=$2 and business_id=$3",
          [Number(form.get("price-" + id)), id, business],
        );
    });
  } catch (error) {
    if ((error as { code?: string }).code === "23505")
      return "Alamat etalase sudah dipakai. Pilih alamat lain.";
    return "Publikasi gagal. Periksa menu dan harga, lalu coba lagi.";
  }
  revalidatePath("/dashboard/etalase");
  revalidatePath("/toko/[slug]", "page");
  return "Etalase tersimpan.";
}
