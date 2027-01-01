"use client";

import { InteractiveIdCard } from "../components/InteractiveIdCard";
import { LoginForm } from "../components/LoginForm";
import { LoginHeader } from "../components/LoginHeader";
import { DEFAULT_ID_CARD_IDENTITY } from "../data/id-card.data";

export function LoginView() {
  return (
    <div className="min-h-screen bg-background text-foreground">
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

        <LoginForm />
      </main>
    </div>
  );
}
