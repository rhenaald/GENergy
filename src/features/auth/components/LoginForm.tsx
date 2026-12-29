"use client";

import type { FormEvent } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, EyeOff, Hash, Lock } from "lucide-react";

interface LoginFormProps {
  identifier: string;
  password: string;
  showPassword: boolean;
  error: string;
  onIdentifierChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onTogglePassword: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function LoginForm({
  identifier,
  password,
  showPassword,
  error,
  onIdentifierChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
}: LoginFormProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-md lg:col-span-6"
    >
      <div className="flex flex-col items-center text-center">
        <Image
          src="/images/logo-genbi-unsil.png"
          alt="Logo GenBI Universitas Siliwangi"
          width={56}
          height={56}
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

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-700">NPM</label>
          <div className="relative mt-1.5">
            <Hash className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <input
              required
              value={identifier}
              onChange={(e) => onIdentifierChange(e.target.value)}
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
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Masukkan password Anda"
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-11 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-[#00338D] focus:outline-none"
            />
            <button
              type="button"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              onClick={onTogglePassword}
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
  );
}
