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
    .regex(/^[a-zA-Z0-9._-]+$/),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  divisionCode: z.string().trim().toUpperCase().min(2),
  prodi: z.string().trim().min(2).max(120),
});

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

export const grantRoleSchema = z
  .object({
    userId: z.string().trim().min(1),
    role: z.enum(["SUPER_USER", "ADMIN", "ANGGOTA"]),
    divisionId: z.string().trim().nullable().optional(),
  })
  .refine(
    (data) => data.role === "SUPER_USER" || Boolean(data.divisionId?.trim()),
    {
      message: "Divisi wajib dipilih untuk role ADMIN atau ANGGOTA.",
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
export type GrantRoleInput = z.infer<typeof grantRoleSchema>;
