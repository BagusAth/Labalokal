"use client";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { publishStore } from "./actions";

export function StoreForm({
  profile,
  menus,
}: {
  profile: { store_slug: string | null; store_phone: string | null };
  menus: { id: string; name: string; price: number; published: boolean }[];
}) {
  const [message, action, pending] = useActionState(publishStore, "");
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          startTransition(() => action(form));
        }}
        className="mt-5 grid gap-5"
      >
        <div className="brutal-card grid gap-4 bg-white p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="font-heading text-xl font-bold sm:col-span-2">
            Alamat dan kontak
          </h2>
          <label>
            Alamat etalase (/toko/…)
            <input
              className="mt-1 block min-h-11 w-full bg-cream-surface px-3 brutal-border-2"
              name="slug"
              required
              pattern="[a-z0-9][a-z0-9\-]{2,59}"
              defaultValue={profile.store_slug ?? ""}
              placeholder="warung-bu-sri"
            />
          </label>
          <label>
            WhatsApp usaha
            <input
              className="mt-1 block min-h-11 w-full bg-cream-surface px-3 brutal-border-2"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="08… atau +62…"
              required
              defaultValue={profile.store_phone ?? ""}
            />
          </label>
        </div>
        <div className="brutal-card bg-white p-5 sm:p-6">
          <fieldset className="min-w-0">
            <legend className="font-heading text-xl font-bold">
              Menu dan harga publik
            </legend>
            {!menus.length && (
              <Link
                className="mt-3 block text-sm font-semibold underline"
                href="/dashboard/menu/tambah"
              >
                Tambah menu pertama
              </Link>
            )}
            {menus.map((m) => (
              <div
                key={m.id}
                className="grid gap-2 items-center border-b border-ink/15 py-3 last:border-0 sm:grid-cols-2"
              >
                <label>
                  <input
                    type="checkbox"
                    name="menu"
                    value={m.id}
                    defaultChecked={m.published}
                  />{" "}
                  {m.name}
                </label>
                <label>
                  Harga {m.name} (Rp)
                  <input
                    className="mt-1 block min-h-11 w-full bg-cream-surface px-3 brutal-border-2"
                    type="number"
                    name={"price-" + m.id}
                    min={1}
                    max={1000000000}
                    defaultValue={m.price}
                  />
                </label>
              </div>
            ))}
          </fieldset>
        </div>
        <button
          disabled={pending}
          className="action-primary justify-self-start"
        >
          Simpan etalase
        </button>
        <p role="status">{message}</p>
      </form>
      {profile.store_slug && (
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            className="action-secondary"
            href={"/toko/" + profile.store_slug}
          >
            Lihat etalase publik
          </Link>
          {profile.store_phone && (
            <a
              className="action-secondary"
              href={"https://wa.me/" + profile.store_phone}
            >
              Coba nomor WhatsApp +{profile.store_phone}
            </a>
          )}
        </div>
      )}
    </>
  );
}
