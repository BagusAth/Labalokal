import { BrandLogo } from "@/components/layout/BrandLogo";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream p-5">
      <section className="w-full max-w-xl bg-white p-8 text-center brutal-card">
        <div className="flex justify-center"><BrandLogo /></div>
        <h1 className="mt-4 font-heading text-4xl font-extrabold">Halaman ini tidak tersedia</h1>
        <p className="mt-3 text-sm text-ink/70">Alamatnya mungkin berubah atau data yang kamu cari sudah dihapus.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="action-primary">Kembali ke beranda</Link>
        </div>
      </section>
    </main>
  );
}
