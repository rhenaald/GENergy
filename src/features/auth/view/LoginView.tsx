"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { InteractiveIdCard } from "../components/InteractiveIdCard";
import { LoginForm } from "../components/LoginForm";
import { LoginHeader } from "../components/LoginHeader";
import { DEFAULT_ID_CARD_IDENTITY } from "../data/id-card.data";
import { loginSchema } from "../schemas/auth.schema";

export function LoginView() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const parsed = loginSchema.safeParse({
      username: identifier,
      password,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "NPM atau password salah.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authClient.signIn.username({
        username: parsed.data.username.toLowerCase(),
        password: parsed.data.password,
      });

      if (result.error) {
        if (result.error.status === 429) {
          setError(
            "Terlalu banyak percobaan login. Silakan tunggu 1 menit lalu coba lagi."
          );
          return;
        }
        if (result.error.status && result.error.status >= 500) {
          setError("Terjadi kesalahan pada server. Silakan coba lagi.");
          return;
        }
        setError("NPM atau password salah.");
        return;
      }

      router.replace("/portal");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-slate-900">
      <LoginHeader />

      <main className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-14 pt-2 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-0">
        {/* Before authentication, ID Card always renders generic placeholder to prevent user enumeration */}
        <div className="flex justify-center lg:col-span-6">
          <InteractiveIdCard
            fullName={DEFAULT_ID_CARD_IDENTITY.fullName}
            nim={DEFAULT_ID_CARD_IDENTITY.nim}
            divisionName={DEFAULT_ID_CARD_IDENTITY.divisionName}
            roleLabel={DEFAULT_ID_CARD_IDENTITY.roleLabel}
            prodi={DEFAULT_ID_CARD_IDENTITY.prodi}
          />
        </div>

        <LoginForm
          identifier={identifier}
          password={password}
          showPassword={showPassword}
          isSubmitting={isSubmitting}
          error={error}
          onIdentifierChange={setIdentifier}
          onPasswordChange={setPassword}
          onTogglePassword={() => setShowPassword((v) => !v)}
          onSubmit={handleLogin}
        />
      </main>
    </div>
  );
}
