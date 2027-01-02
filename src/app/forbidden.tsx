import Link from "next/link";
import { ArrowLeft, ArrowLeftRight, ShieldBan } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <main className="light-studio-bg flex min-h-screen items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-lg rounded-3xl border border-rose-200/80 bg-white/95 p-8 text-center shadow-[0_24px_60px_-24px_rgba(15,23,42,0.18)] backdrop-blur">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
          <ShieldBan className="size-7" />
        </div>

        <p className="font-mono text-xs font-semibold tracking-widest text-rose-600 uppercase">
          HTTP 403 · Akses Ditolak
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-slate-900">
          Fitur Tidak Tersedia pada Mode Role Ini
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Halaman atau aksi yang Anda tuju tidak termasuk dalam hak akses role
          yang sedang aktif. Jika akun Anda memiliki lebih dari satu peran,
          silakan beralih ke role yang sesuai. Jika belum memiliki role aktif,
          hubungi Admin / Kabid Medinkom.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/portal"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <ArrowLeft className="size-4" />
            Kembali ke Portal
          </Link>
          <Link
            href="/select-role"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeftRight className="size-4" />
            Pilih / Ganti Role
          </Link>
        </div>

        <p className="mt-6 text-xs text-slate-400">
          Butuh masuk dengan akun berbeda?{" "}
          <Link
            href="/login"
            className="font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900"
          >
            Halaman Login
          </Link>
        </p>
      </div>
    </main>
  );
}
