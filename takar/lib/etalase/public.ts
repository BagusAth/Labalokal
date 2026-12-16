import "server-only";
import { queryDb } from "@/lib/db/client";

export const validSlug = /^[a-z0-9][a-z0-9-]{2,59}$/;
export async function readStore(slug: string) {
  if (!validSlug.test(slug)) return null;
  const { rows } = await queryDb<{
    name: string;
    phone: string;
    id: string | null;
    menu: string | null;
    price: number;
  }>(
    `select b.name,b.store_phone as phone,m.id,m.name as menu,m.published_price::float8 as price
     from businesses b left join menu_items m on m.business_id=b.id and m.active and m.published and m.published_price is not null
     where b.store_slug=$1 and b.store_phone is not null order by m.name,m.id`,
    [slug],
  );
  if (!rows.length) return null;
  return {
    name: rows[0].name,
    phone: rows[0].phone,
    menus: rows.flatMap((r) =>
      r.id && r.menu ? [{ id: r.id, name: r.menu, price: r.price }] : [],
    ),
  };
}
