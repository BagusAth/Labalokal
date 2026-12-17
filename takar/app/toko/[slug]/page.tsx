import { Store } from "lucide-react";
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
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:p-8 lg:py-12">
      <header className="store-sign">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <Store size={18} aria-hidden="true" />
          Etalase warung
        </p>
        <h1 className="break-words font-heading text-3xl font-bold tracking-tight sm:text-5xl">
          {store.name}
        </h1>
      </header>
      <Cart slug={slug} initial={store} />
    </main>
  );
}
