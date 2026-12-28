"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Hash, Lock } from "lucide-react";
import { useGenbi } from "@/context/GenbiContext";
import { InteractiveIdCard } from "@/components/login/InteractiveIdCard";

export default function LoginPage() {
  const router = useRouter();
  const { state, login } = useGenbi();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Before login / before matching NPM, show "GenBIers"
  const matchedUser = useMemo(() => {
    const clean = identifier.trim().toLowerCase();
    if (!clean) return null;
    return state.users.find((u) => u.nim.toLowerCase() === clean) ?? null;
  }, [identifier, state.users]);

  const cardFullName = matchedUser ? matchedUser.fullName : "GenBIers";
  const cardNim = matchedUser ? matchedUser.nim : "UNSIL";
  const cardDivision = matchedUser
    ? state.divisions.find((d) => d.id === matchedUser.divisionId)?.name ??
      "GenBI Unsil"
    : "GenBI Komisariat Unsil";
  const cardProdi = matchedUser ? matchedUser.prodi : "Energi untuk Negeri";
  const cardRole = matchedUser
    ? matchedUser.role === "super_user"
      ? "Super User"
      : matchedUser.role === "admin"
      ? "Admin / Kabid"
      : "Anggota"
    : "GenBIers";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = login(identifier, password);
    if (!res.ok) {
      setError(res.error ?? "Gagal masuk.");
      return;
    }
    router.push("/portal");
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-slate-900">
      {/* Top Minimal Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-5 sm:px-8">
        <Link
          href="/"
          aria-label="Kembali ke Beranda"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:border-[#00338D] hover:text-[#00338D]"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 shadow-2xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-genbi-unsil.png"
            alt="Logo GenBI Unsil"
            className="h-5 w-5 object-contain"
          />
          <span className="text-xs font-extrabold tracking-tight text-[#00338D]">
            GENergy
          </span>
        </div>
      </header>

      {/* Split Stage: Left 3D Hanging ID Card + Right Clean Form */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-14 pt-2 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-0">
        {/* Left: Interactive 3D Hanging ID Card */}
        <div className="flex justify-center lg:col-span-6">
          <InteractiveIdCard
            fullName={cardFullName}
            nim={cardNim}
            divisionName={cardDivision}
            roleLabel={cardRole}
            prodi={cardProdi}
          />
        </div>

        {/* Right: Clean Minimalist Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-md lg:col-span-6"
        >
          <div className="flex flex-col items-center text-center">
            {/* Official GenBI Logo Centered */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-genbi-unsil.png"
              alt="Logo GenBI Universitas Siliwangi"
              className="h-14 w-14 object-contain"
            />

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Masuk ke akun Anda.
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Selamat datang di portal GenBI Unsil.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                NPM
              </label>
              <div className="relative mt-1.5">
                <Hash className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan NPM Anda"
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-[#00338D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                PIN / Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-11 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-[#00338D] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-3 rounded-lg p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-full bg-[#00338D] py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#E31E24] cursor-pointer"
            >
              Masuk ke Portal
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
