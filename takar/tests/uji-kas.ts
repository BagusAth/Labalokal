import assert from "node:assert/strict";
import { entryAmounts, validEntry, type EntryInput } from "../lib/kas/ledger";

const sale: EntryInput = {
  kind: "sale",
  date: "2026-12-16",
  menuId: "00000000-0000-0000-0000-000000000012",
  quantity: 2,
  price: 14000,
  channel: "antar",
  fee: 20,
  label: "Ayam",
};
const result = entryAmounts({ ...sale, cost: 9000 });
assert.deepEqual(result, {
  gross: 28000,
  fees: 5600,
  margin: 4400,
  expense: 0,
  cash: 22400,
});
const expense = entryAmounts({
  ...sale,
  kind: "expense",
  price: 3000,
  quantity: 1,
  cost: 0,
  fee: 0,
});
assert.equal(expense.margin, 0);
assert.equal(result.cash + expense.cash, 19400);
assert.ok(validEntry(sale, sale.date));
for (const patch of [
  { date: "2026-02-30" },
  { quantity: 0 },
  { date: "2026-12-17" },
  { menuId: "tidak-valid" },
  { price: -5 },
  { fee: 101 },
]) {
  assert.equal(validEntry({ ...sale, ...patch }, sale.date), false);
}
console.log(
  "Buku kas: omzet, komisi, margin, arus kas, dan validasi transaksi lulus.",
);
