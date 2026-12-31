import { Suspense } from "react";
import { LoginView } from "@/features/auth";
import { redirectIfAuthenticated } from "@/lib/auth-guard";

async function LoginContent() {
  await redirectIfAuthenticated();
  return <LoginView />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-xs font-medium text-muted-foreground">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
