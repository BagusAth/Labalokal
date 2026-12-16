export interface EntryInput {
  kind: "sale" | "expense";
  date: string;
  menuId: string;
  label: string;
  channel: "langsung" | "antar";
  quantity: number;
  price: number;
  fee: number;
}

export interface EntryRow {
  request_id: string;
  date: string;
  kind: EntryInput["kind"];
  label: string;
  channel: EntryInput["channel"];
  quantity: number;
  price: number;
  cost: number;
  fee: number;
}

export function entryAmounts(
  entry: Pick<EntryRow, "kind" | "price" | "quantity" | "cost" | "fee">,
) {
  const amount = entry.quantity * entry.price;
  const sale = entry.kind === "sale";
  const gross = sale ? amount : 0;
  const fees = sale ? Math.round((gross * entry.fee) / 100) : 0;
  const expense = sale ? 0 : amount;
  return {
    gross,
    fees,
    expense,
    margin: gross - fees - (sale ? entry.quantity * entry.cost : 0),
    cash: gross - fees - expense,
  };
}

export const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validEntry(v: EntryInput, today: string) {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v.date) || v.date > today) return false;
  const date = new Date(v.date + "T12:00:00Z");
  if (isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== v.date)
    return false;
  if (!Number.isSafeInteger(v.price) || v.price < 1 || v.price > 1e9)
    return false;
  if (v.kind === "expense")
    return (
      typeof v.label === "string" &&
      v.label.trim().length > 0 &&
      v.label.trim().length <= 180
    );
  return (
    v.kind === "sale" &&
    uuidPattern.test(v.menuId) &&
    Number.isInteger(v.quantity) &&
    v.quantity > 0 &&
    v.quantity <= 10000 &&
    ["langsung", "antar"].includes(v.channel) &&
    Number.isFinite(v.fee) &&
    v.fee >= 0 &&
    v.fee <= 100
  );
}
