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
        className="mt-4 grid max-w-lg gap-4"
      >
        <label>
          Alamat etalase (/toko/…)
          <input
            className="block w-full p-2 brutal-border-2"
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
            className="block w-full p-2 brutal-border-2"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="08… atau +62…"
            required
            defaultValue={profile.store_phone ?? ""}
          />
        </label>
        <fieldset>
          <legend className="font-bold">Menu dan harga publik</legend>
          {menus.map((m) => (
            <div key={m.id} className="grid gap-2 border-b py-3 sm:grid-cols-2">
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
                  className="w-full p-1 brutal-border-2"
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
        <button
          disabled={pending}
          className="brutal-btn bg-warning-yellow p-3 font-bold"
        >
          Simpan etalase
        </button>
        <p role="status">{message}</p>
      </form>
      {profile.store_slug && (
        <div className="mt-4 space-y-2">
          <Link
            className="block underline"
            href={"/toko/" + profile.store_slug}
          >
            Lihat etalase publik
          </Link>
          {profile.store_phone && (
            <a
              className="block underline"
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
