import { z } from "zod";

export const MAX_PROOF_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PROOF_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const PRESTASI_LEVELS = [
  "Kampus / Universitas",
  "Regional / Wilayah",
  "Nasional",
  "Internasional",
] as const;

export const KESIBUKAN_TYPES = [
  "Organisasi / Kepanitiaan",
  "Magang / Kerja",
  "Volunteer / Pengabdian",
  "Lainnya",
] as const;

export function validateProofImageFile(file: File): string | null {
  const allowedExtensions = /\.(jpe?g|png|webp)$/i;
  const isAllowedMime = ALLOWED_PROOF_IMAGE_TYPES.includes(
    file.type as (typeof ALLOWED_PROOF_IMAGE_TYPES)[number]
  );

  if (!isAllowedMime || !allowedExtensions.test(file.name)) {
    return "Format bukti foto harus JPG, PNG, atau WEBP.";
  }
  if (file.size > MAX_PROOF_IMAGE_BYTES) {
    return "Ukuran bukti foto maksimal 5 MB.";
  }
  return null;
}

export const addActivitySchema = z.object({
  type: z.enum(["kesibukan", "prestasi"]),
  title: z
    .string()
    .trim()
    .min(3, "Nama kegiatan/prestasi minimal 3 karakter.")
    .max(150, "Nama kegiatan/prestasi maksimal 150 karakter."),
  categoryOrLevel: z
    .string()
    .trim()
    .min(1, "Pilih tingkat atau jenis kegiatan."),
  periodOrYear: z
    .string()
    .trim()
    .min(4, "Tahun atau periode minimal 4 karakter.")
    .max(30, "Tahun atau periode maksimal 30 karakter."),
  organizer: z
    .string()
    .trim()
    .min(2, "Tempat atau penyelenggara wajib diisi.")
    .max(150, "Tempat atau penyelenggara maksimal 150 karakter."),
  fileName: z.string().trim(),
  proofImageUrl: z.string().trim(),
});

export type AddActivityFormInput = z.infer<typeof addActivitySchema>;
