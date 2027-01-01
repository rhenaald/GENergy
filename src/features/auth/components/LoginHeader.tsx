import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LoginHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-5 sm:px-8">
      <Link
        href="/"
        aria-label="Kembali ke Beranda"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:border-[#00338D] hover:text-[#00338D]"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>

      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 shadow-2xs">
        <Image
          src="/images/logo-genbi-unsil.png"
          alt="Logo GenBI Unsil"
          width={20}
          height={20}
          className="h-5 w-5 object-contain"
        />
        <span className="text-xs font-extrabold tracking-tight text-[#00338D]">
          Genergy
        </span>
      </div>
    </header>
  );
}
