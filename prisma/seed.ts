import { config as loadEnv } from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient, RoleType } from "../src/generated/prisma/client";

loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

const connectionString =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL_UNPOOLED atau DATABASE_URL wajib diisi sebelum menjalankan seed."
  );
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

const DIVISIONS = [
  { id: "div-bph", code: "BPH", name: "BPH Inti" },
  { id: "div-soslingmas", code: "SOSLINGMAS", name: "Bid. Soslingmas" },
  { id: "div-pend", code: "PEND", name: "Bid. Pendidikan & Riset" },
  { id: "div-ekraf", code: "EKRAF", name: "Bid. Ekraf & Kemitraan" },
  { id: "div-branding", code: "BRANDING", name: "Bid. Branding & Marketing" },
  { id: "div-msdm", code: "MSDM", name: "Bid. MSDM" },
  { id: "div-medinkom", code: "MEDINKOM", name: "Biro Medinkom" },
] as const;

interface SeedUserSpec {
  username: string;
  name: string;
  email: string;
  divisionId: string;
  prodi: string;
  summaryRole: "admin" | "anggota";
  mustChangePassword: boolean;
  roles: { role: RoleType; divisionId: string | null }[];
}

async function ensureActiveUserRole({
  userId,
  role,
  divisionId,
  periodId,
  grantedById,
}: {
  userId: string;
  role: RoleType;
  divisionId: string | null;
  periodId: string;
  grantedById?: string;
}) {
  const existing = await prisma.userRole.findFirst({
    where: {
      userId,
      role,
      divisionId,
      periodId,
      revokedAt: null,
    },
    select: { id: true },
  });

  if (existing) return existing;

  return prisma.userRole.create({
    data: {
      userId,
      role,
      divisionId,
      periodId,
      grantedById: grantedById ?? null,
    },
  });
}

async function ensureSeedUser(
  spec: SeedUserSpec,
  periodId: string,
  plainPassword: string
) {
  const normalizedUsername = spec.username.trim().toLowerCase();
  const normalizedEmail = spec.email.trim().toLowerCase();

  let user = await prisma.user.findUnique({
    where: { username: normalizedUsername },
    select: { id: true },
  });

  if (!user) {
    user = await prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {
        username: normalizedUsername,
        displayUsername: spec.username.trim(),
        name: spec.name,
        divisionId: spec.divisionId,
        prodi: spec.prodi,
        role: spec.summaryRole,
        isActive: true,
      },
      create: {
        username: normalizedUsername,
        displayUsername: spec.username.trim(),
        name: spec.name,
        email: normalizedEmail,
        emailVerified: true,
        divisionId: spec.divisionId,
        prodi: spec.prodi,
        role: spec.summaryRole,
        isActive: true,
        mustChangePassword: spec.mustChangePassword,
      },
      select: { id: true },
    });
  }

  const existingAccount = await prisma.account.findFirst({
    where: {
      userId: user.id,
      providerId: "credential",
    },
    select: { id: true },
  });

  if (!existingAccount) {
    const passwordHash = await hashPassword(plainPassword);
    await prisma.account.create({
      data: {
        userId: user.id,
        accountId: user.id,
        providerId: "credential",
        password: passwordHash,
      },
    });
  }

  for (const r of spec.roles) {
    await ensureActiveUserRole({
      userId: user.id,
      role: r.role,
      divisionId: r.divisionId,
      periodId,
    });
  }

  return user;
}

async function main() {
  console.log("Seeding GENergy divisions...");
  for (const div of DIVISIONS) {
    await prisma.division.upsert({
      where: { id: div.id },
      update: { code: div.code, name: div.name },
      create: { id: div.id, code: div.code, name: div.name },
    });
  }

  console.log("Seeding active period 2026/2027...");
  const period = await prisma.period.upsert({
    where: { label: "2026/2027" },
    update: { isActive: true },
    create: {
      label: "2026/2027",
      startDate: new Date("2026-09-01T00:00:00.000Z"),
      endDate: new Date("2027-08-31T23:59:59.999Z"),
      isActive: true,
    },
  });

  const superNpm = process.env.BOOTSTRAP_SUPER_USER_NPM?.trim();
  const superName = process.env.BOOTSTRAP_SUPER_USER_NAME?.trim();
  const superEmail = process.env.BOOTSTRAP_SUPER_USER_EMAIL?.trim();
  const superPassword = process.env.BOOTSTRAP_SUPER_USER_PASSWORD;

  if (!superNpm || !superName || !superEmail || !superPassword) {
    throw new Error(
      "BOOTSTRAP_SUPER_USER_NPM, BOOTSTRAP_SUPER_USER_NAME, BOOTSTRAP_SUPER_USER_EMAIL, dan BOOTSTRAP_SUPER_USER_PASSWORD wajib diisi."
    );
  }

  const samplePassword =
    process.env.BOOTSTRAP_SEED_PASSWORD ?? superPassword;

  console.log("Seeding bootstrap ADMIN and 5-role sample accounts...");
  const seedUsers: SeedUserSpec[] = [
    {
      username: superNpm,
      name: superName,
      email: superEmail,
      divisionId: "div-medinkom",
      prodi: "Informatika",
      summaryRole: "admin",
      mustChangePassword: false,
      roles: [
        { role: RoleType.ADMIN, divisionId: null },
        { role: RoleType.ANGGOTA, divisionId: "div-medinkom" },
      ],
    },
    {
      username: "237006002",
      name: "Farhan Maulana",
      email: "farhan.maulana@unsil.ac.id",
      divisionId: "div-bph",
      prodi: "Ekonomi Pembangunan",
      summaryRole: "anggota",
      mustChangePassword: true,
      roles: [
        { role: RoleType.KETUA, divisionId: null },
        { role: RoleType.ANGGOTA, divisionId: "div-bph" },
      ],
    },
    {
      username: "237006014",
      name: "Nadia Putri Salsabila",
      email: "nadia.putri@unsil.ac.id",
      divisionId: "div-branding",
      prodi: "Sistem Informasi",
      summaryRole: "anggota",
      mustChangePassword: true,
      roles: [
        { role: RoleType.KEPALA_BIDANG, divisionId: "div-branding" },
        { role: RoleType.ANGGOTA, divisionId: "div-branding" },
      ],
    },
    {
      username: "237006031",
      name: "Raihan Akbar",
      email: "raihan.akbar@unsil.ac.id",
      divisionId: "div-msdm",
      prodi: "Manajemen",
      summaryRole: "anggota",
      mustChangePassword: true,
      roles: [
        { role: RoleType.ANGGOTA, divisionId: "div-msdm" },
        { role: RoleType.PIC_MONITORING, divisionId: "div-branding" },
      ],
    },
    {
      username: "247006055",
      name: "Salma Azzahra",
      email: "salma.azzahra@unsil.ac.id",
      divisionId: "div-branding",
      prodi: "Ilmu Komunikasi",
      summaryRole: "anggota",
      mustChangePassword: true,
      roles: [{ role: RoleType.ANGGOTA, divisionId: "div-branding" }],
    },
  ];

  for (const spec of seedUsers) {
    const pw =
      spec.username === superNpm ? superPassword : samplePassword;
    await ensureSeedUser(spec, period.id, pw);
  }

  console.log("Seed GENergy selesai dengan aman (idempoten).");
}

main()
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
