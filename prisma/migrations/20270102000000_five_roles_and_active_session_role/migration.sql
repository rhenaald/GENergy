-- Phase 1B: 5-Role Scoped RBAC & Session.activeUserRoleId

-- 1. Drop partial unique index referencing "UserRole"."role" before altering enum type
DROP INDEX IF EXISTS "uq_active_user_role";

-- 2. Create new 5-role enum type
CREATE TYPE "RoleType_v2" AS ENUM (
  'ANGGOTA',
  'KEPALA_BIDANG',
  'PIC_MONITORING',
  'KETUA',
  'ADMIN'
);

-- 3. Convert existing "UserRole"."role" values safely
ALTER TABLE "UserRole"
  ALTER COLUMN "role" TYPE "RoleType_v2"
  USING (
    CASE "role"::text
      WHEN 'SUPER_USER' THEN 'ADMIN'::"RoleType_v2"
      WHEN 'ADMIN' THEN 'ADMIN'::"RoleType_v2"
      ELSE 'ANGGOTA'::"RoleType_v2"
    END
  );

-- 4. Replace old enum with new enum
DROP TYPE "RoleType";
ALTER TYPE "RoleType_v2" RENAME TO "RoleType";

-- 5. Recreate partial unique index for active scoped roles
CREATE UNIQUE INDEX uq_active_user_role
  ON "UserRole" ("userId", "role", COALESCE("divisionId", '__GLOBAL__'), "periodId")
  WHERE "revokedAt" IS NULL;

-- 6. Add server-owned activeUserRoleId to Session
ALTER TABLE "Session"
  ADD COLUMN "activeUserRoleId" TEXT;

CREATE INDEX "Session_activeUserRoleId_idx"
  ON "Session"("activeUserRoleId");

ALTER TABLE "Session"
  ADD CONSTRAINT "Session_activeUserRoleId_fkey"
  FOREIGN KEY ("activeUserRoleId") REFERENCES "UserRole"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 7. Sync Better Auth summary role: only users with an active ADMIN role keep 'admin'
UPDATE "User" u
SET "role" = CASE
  WHEN EXISTS (
    SELECT 1
    FROM "UserRole" ur
    JOIN "Period" p ON p."id" = ur."periodId"
    WHERE ur."userId" = u."id"
      AND ur."role" = 'ADMIN'
      AND ur."revokedAt" IS NULL
      AND p."isActive" = true
  ) THEN 'admin'
  ELSE 'anggota'
END;
