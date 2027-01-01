import { Suspense } from "react";
import { PortalView } from "@/features/portal";
import { requireSession } from "@/lib/auth-guard";

async function PortalContent() {
  const session = await requireSession();
  return <PortalView sessionUser={session.user} />;
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-xs font-medium text-slate-500">
          Memuat portal GENergy...
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
