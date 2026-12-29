"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useGenbi } from "@/context/GenbiContext";
import { InteractiveIdCard } from "../components/InteractiveIdCard";
import { LoginForm } from "../components/LoginForm";
import { LoginHeader } from "../components/LoginHeader";
import { resolveIdCardIdentity } from "../utils/id-card.utils";

export function LoginView() {
  const router = useRouter();
  const { state, login } = useGenbi();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const cardIdentity = useMemo(
    () => resolveIdCardIdentity(identifier, state.users, state.divisions),
    [identifier, state.users, state.divisions]
  );

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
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
      <LoginHeader />

      <main className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-14 pt-2 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-0">
        <div className="flex justify-center lg:col-span-6">
          <InteractiveIdCard
            fullName={cardIdentity.fullName}
            nim={cardIdentity.nim}
            divisionName={cardIdentity.divisionName}
            roleLabel={cardIdentity.roleLabel}
            prodi={cardIdentity.prodi}
          />
        </div>

        <LoginForm
          identifier={identifier}
          password={password}
          showPassword={showPassword}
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
