import Link from "next/link";

interface MobileHeaderProps {
  /** Nama kabupaten warung, bukan teks yang dipatok. */
  regionName?: string | null;
  /** Tanggal harga terakhir, sudah dalam bentuk "13 Sep 2026". */
  hargaTanggal?: string | null;
  /** true bila sinkronisasi yang seharusnya sudah berjalan belum berhasil. */
  hargaBasi?: boolean;
}

export function MobileHeader({
  regionName,
  hargaTanggal,
  hargaBasi,
}: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-ink/15 bg-white px-4 py-2.5 md:hidden">
      <Link
        href="/dashboard"
        prefetch={false}
        className="flex items-center gap-2"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-green text-xl font-heading font-black text-white">
          L
        </span>
        <span>
          <strong className="block font-heading text-2xl leading-none">
            LabaLokal
          </strong>
          {/* Jangan mengaku "hari ini" tanpa memeriksa tanggalnya. */}
          <small className="block pt-1 text-[10px] leading-tight text-ink/70">
            {regionName ?? "Warungmu"} ·{" "}
            {hargaTanggal
              ? `Harga ${hargaTanggal}${hargaBasi ? " · perlu diperbarui" : ""}`
              : "Harga belum masuk"}
          </small>
        </span>
      </Link>
      <Link
        href="/dashboard/belanja"
        prefetch={false}
        className="inline-flex min-h-11 shrink-0 items-center rounded-lg bg-accent-green/10 px-3 text-xs font-bold text-accent-green"
      >
        Catat Nota
      </Link>
    </header>
  );
}
