import { Suspense } from "react";
import { UsersView } from "@/features/users";
import {
  listDivisions,
  listUsersWithActiveRoles,
} from "@/features/users/server";
import { requireActivePermission } from "@/lib/auth-guard";

async function UsersContent() {
  const session = await requireActivePermission("users:manage");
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
        <div className="py-12 text-center text-xs font-medium text-muted-foreground">
          Memuat manajemen akun...
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}
