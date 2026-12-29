import type { Division, Role, User } from "@/types/genbi";
import { DEFAULT_ID_CARD_IDENTITY } from "../data/id-card.data";
import type { IdCardIdentity } from "../types/auth.types";

export function formatRoleLabel(role: Role): string {
  if (role === "super_user") return "Super User";
  if (role === "admin") return "Admin / Kabid";
  return "Anggota";
}

export function resolveIdCardIdentity(
  identifier: string,
  users: User[],
  divisions: Division[]
): IdCardIdentity {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return DEFAULT_ID_CARD_IDENTITY;

  const matchedUser = users.find((u) => u.nim.toLowerCase() === clean) ?? null;
  if (!matchedUser) return DEFAULT_ID_CARD_IDENTITY;

  const divisionName =
    divisions.find((d) => d.id === matchedUser.divisionId)?.name ??
    "GenBI Unsil";

  return {
    fullName: matchedUser.fullName,
    nim: matchedUser.nim,
    divisionName,
    roleLabel: formatRoleLabel(matchedUser.role),
    prodi: matchedUser.prodi,
  };
}
