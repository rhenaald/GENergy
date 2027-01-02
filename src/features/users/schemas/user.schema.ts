import { z } from "zod";

export const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(5, "NPM minimal 5 karakter.")
    .max(30, "NPM maksimal 30 karakter.")
    .regex(/^[a-zA-Z0-9._-]+$/, "NPM hanya boleh huruf, angka, titik, atau strip."),
  name: z.string().trim().min(2, "Nama lengkap wajib diisi.").max(120),
  email: z.string().trim().toLowerCase().email("Email tidak valid."),
  divisionId: z.string().trim().min(1, "Divisi wajib dipilih."),
  prodi: z.string().trim().min(2, "Program studi wajib diisi.").max(120),
  temporaryPassword: z
    .string()
    .min(8, "Password sementara minimal 8 karakter.")
    .max(128),
});

export const updateUserSchema = z.object({
  userId: z.string().trim().min(1),
  name: z.string().trim().min(2, "Nama lengkap wajib diisi.").max(120),
  divisionId: z.string().trim().min(1, "Divisi wajib dipilih."),
  prodi: z.string().trim().min(2, "Program studi wajib diisi.").max(120),
});

export const csvImportRowSchema = z.object({
  username: z
    .string()
    .trim()
    .min(5, "NPM minimal 5 karakter.")
    .max(30)
    .regex(/^[a-zA-Z0-9._-]+$/, "Format NPM tidak valid."),
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  email: z.string().trim().toLowerCase().email("Email tidak valid."),
  divisionCode: z.string().trim().toUpperCase().min(2, "Kode divisi wajib diisi."),
  prodi: z.string().trim().min(2, "Prodi wajib diisi.").max(120),
});

export function parseCsvLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line, idx) => !(idx === 0 && line.toLowerCase().startsWith("npm,")))
    .map((line) => {
      const [username = "", name = "", email = "", divisionCode = "", prodi = ""] =
        line.split(",").map((cell) => cell.trim());
      return { username, name, email, divisionCode, prodi };
    });
}

export const csvImportSchema = z.object({
  defaultPassword: z
    .string()
    .min(8, "Password sementara default minimal 8 karakter.")
    .max(128),
  rows: z
    .array(csvImportRowSchema)
    .min(1, "Minimal 1 baris data CSV.")
    .max(200, "Maksimal 200 baris per import."),
});

export const importCsvFormSchema = z
  .object({
    defaultPassword: z
      .string()
      .min(8, "Password sementara default minimal 8 karakter.")
      .max(128),
    csvText: z.string().trim().min(1, "Masukkan minimal 1 baris data CSV."),
  })
  .superRefine((data, ctx) => {
    const rows = parseCsvLines(data.csvText);
    if (rows.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["csvText"],
        message: "Masukkan minimal 1 baris data CSV yang valid.",
      });
      return;
    }
    if (rows.length > 200) {
      ctx.addIssue({
        code: "custom",
        path: ["csvText"],
        message: "Maksimal 200 baris per import.",
      });
      return;
    }
    for (let i = 0; i < rows.length; i += 1) {
      const result = csvImportRowSchema.safeParse(rows[i]);
      if (!result.success) {
        const first = result.error.issues[0];
        ctx.addIssue({
          code: "custom",
          path: ["csvText"],
          message: `Baris ${i + 1}: ${first?.message ?? "Format CSV tidak valid."}`,
        });
        return;
      }
    }
  });

const SCOPED_ROLE_VALUES = new Set(["ANGGOTA", "KEPALA_BIDANG", "PIC_MONITORING"]);

export const grantRoleSchema = z
  .object({
    userId: z.string().trim().min(1),
    role: z.enum([
      "ANGGOTA",
      "KEPALA_BIDANG",
      "PIC_MONITORING",
      "KETUA",
      "ADMIN",
    ]),
    divisionId: z.string().trim().nullable().optional(),
  })
  .refine(
    (data) =>
      !SCOPED_ROLE_VALUES.has(data.role) || Boolean(data.divisionId?.trim()),
    {
      message:
        "Divisi wajib dipilih untuk role ANGGOTA, KEPALA_BIDANG, atau PIC_MONITORING.",
      path: ["divisionId"],
    }
  );

export const revokeRoleSchema = z.object({
  userRoleId: z.string().trim().min(1),
});

export const toggleActiveSchema = z.object({
  userId: z.string().trim().min(1),
  isActive: z.boolean(),
});

export const resetPasswordSchema = z.object({
  userId: z.string().trim().min(1),
  newPassword: z
    .string()
    .min(8, "Password sementara minimal 8 karakter.")
    .max(128),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CsvImportInput = z.infer<typeof csvImportSchema>;
export type ImportCsvFormInput = z.infer<typeof importCsvFormSchema>;
export type GrantRoleInput = z.infer<typeof grantRoleSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
