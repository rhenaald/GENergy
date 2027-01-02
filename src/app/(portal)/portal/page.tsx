import { Suspense } from "react";
import { PortalView } from "@/features/portal";
import { requireActiveRole } from "@/lib/auth-guard";

async function PortalContent() {
  const session = await requireActiveRole();
  return <PortalView sessionUser={session.user} />;
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs font-medium text-muted-foreground">
          Memuat portal GENergy...
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
