import { Suspense } from "react";
import { UsersView } from "@/features/users";
import {
  listDivisions,
  listUsersWithActiveRoles,
} from "@/features/users/server";
import { requireSuperUser } from "@/lib/auth-guard";

async function UsersContent() {
  const session = await requireSuperUser();
  const [users, divisions] = await Promise.all([
    listUsersWithActiveRoles(),
    listDivisions(),
  ]);

  return (
    <UsersView
      initialUsers={users}
      divisions={divisions}
      currentUserId={session.user.id}
    />
  );
}

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-xs font-medium text-slate-500">
          Memuat manajemen akun...
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}
