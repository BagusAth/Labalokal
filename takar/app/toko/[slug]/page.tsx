import { BrandLogo } from "@/components/layout/BrandLogo";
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
      <div className="mb-5"><BrandLogo /></div>
      <header className="store-sign">
        <h1 className="break-words font-heading text-3xl font-bold tracking-tight sm:text-5xl">
          {store.name}
        </h1>
      </header>
      <Cart slug={slug} initial={store} />
    </main>
  );
}
