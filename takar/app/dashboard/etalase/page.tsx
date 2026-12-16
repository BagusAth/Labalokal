import { getCurrentBusinessId, queryAppDb } from "@/lib/auth/context";
import { StoreForm } from "./store-form";

export default async function Page() {
  const business = await getCurrentBusinessId();
  const [profile, menus] = await Promise.all([
    queryAppDb<{ store_slug: string | null; store_phone: string | null }>(
      "select store_slug,store_phone from businesses where id=$1",
      [business],
    ),
    queryAppDb<{ id: string; name: string; price: number; published: boolean }>(
      "select id,name,coalesce(published_price,sell_price)::float8 as price,published from menu_items where active and business_id=$1 order by name,id",
      [business],
    ),
  ]);
  return (
    <section className="brutal-card bg-white p-5">
      <h1 className="font-heading text-3xl font-bold">Etalase WhatsApp</h1>
      <StoreForm profile={profile.rows[0]} menus={menus.rows} />
    </section>
  );
}
