import { Suspense, type ReactNode } from "react";
import { PortalShell } from "@/components/layout";
import { requireActiveRole, requireSession } from "@/lib/auth-guard";

async function PortalLayoutContent({ children }: { children: ReactNode }) {
  const session = await requireSession({ allowPasswordChange: true });

  // Belum ganti password: tampil standalone tanpa sidebar agar fokus menyelesaikan kewajiban ganti password
  if (session.user.mustChangePassword) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8 sm:px-6 md:py-12">
        {children}
      </main>
    );
  }

  const activeSession = await requireActiveRole();

  return (
    <PortalShell sessionUser={activeSession.user}>
      {children}
    </PortalShell>
  );
}

export default function PortalGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-xs font-medium text-muted-foreground">
          Memuat portal GENergy...
        </div>
      }
    >
      <PortalLayoutContent>{children}</PortalLayoutContent>
    </Suspense>
  );
}
