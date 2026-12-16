import { notFound } from "next/navigation";
import { readStore } from "@/lib/etalase/public";
import { Cart } from "./cart";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await readStore(slug);
  if (!store) notFound();
  return (
    <main className="mx-auto max-w-2xl p-5">
      <h1 className="mb-4 font-heading text-4xl font-bold">{store.name}</h1>
      <Cart slug={slug} initial={store} />
    </main>
  );
}
