import assert from "node:assert/strict";
import { analisisKompetitor } from "../lib/calculations/harga-kompetitor";

const cumi = analisisKompetitor("Nasgor cumi", "Semarang", "Nasi goreng")!;
const telur = analisisKompetitor("Nasi goreng telur", "Semarang", "Nasi goreng")!;
assert.match(cumi.terdekat.menu, /Cumi/);
assert.match(telur.terdekat.menu, /Telur/);
assert.ok(cumi.acuan > telur.acuan);
assert.equal(cumi.jumlah, 2);
assert.ok(cumi.acuan <= cumi.max && cumi.acuan >= cumi.min);
assert.equal(analisisKompetitor("Soto ayam", "Semarang", "Ayam geprek"), null);
assert.equal(analisisKompetitor("Nasi goreng", "Kabupaten Bandung", "Nasi goreng"), null);
assert.equal(analisisKompetitor("  ", "Bandung", "Ayam geprek"), null);
assert.equal(analisisKompetitor("Ayam geprek kriuk", "Bandung", "Ayam geprek")?.terdekat.warung, "Ayam Geprek De El El, Coblong");
console.log("Pencocokan menu, batas wilayah dan harga acuan lulus.");
