"use server";
import { readStore } from "@/lib/etalase/public";
export async function refreshStore(slug: string) {
  return readStore(slug);
}
