import "server-only";
import { cache } from "react";
import { getCurrentBusinessId, queryAppDb } from "@/lib/auth/context";
import { hariIniJakarta } from "@/lib/tanggal";
import type { EntryRow } from "./ledger";

export const getLedger = cache(async () => {
  const id = await getCurrentBusinessId();
  const today = hariIniJakarta();
  const start = new Date(today + "T12:00:00Z");
  start.setUTCDate(start.getUTCDate() - 29);
  const since = start.toISOString().slice(0, 10);
  const { rows } = await queryAppDb<EntryRow>(
    `select request_id, entry_date::text as date, kind,label,channel,quantity,
            unit_price::float8 as price,unit_cost::float8 as cost,fee_pct::float8 as fee
       from cash_entries where business_id=$1 and entry_date between $2 and $3
       order by entry_date desc,created_at desc`,
    [id, since, today],
  );
  return { rows, since, today };
});
