import { z } from "zod";

export const createEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul event minimal 3 karakter.")
      .max(150, "Judul event maksimal 150 karakter."),
    description: z
      .string()
      .trim()
      .max(1000, "Deskripsi maksimal 1000 karakter."),
    category: z.enum(["bidang", "genbi", "bi"]),
    divisionId: z.string().trim().optional(),
    eventDate: z
      .string()
      .trim()
      .min(1, "Tanggal dan waktu wajib diisi.")
      .refine((v) => !Number.isNaN(new Date(v).getTime()), {
        message: "Format tanggal tidak valid.",
      }),
    location: z
      .string()
      .trim()
      .min(2, "Lokasi atau platform minimal 2 karakter.")
      .max(200, "Lokasi maksimal 200 karakter."),
    pointsReward: z
      .number({ error: "Poin kehadiran harus berupa angka." })
      .int("Poin kehadiran harus bilangan bulat.")
      .min(1, "Poin kehadiran minimal 1.")
      .max(50, "Poin kehadiran maksimal 50."),
  })
  .refine(
    (data) => data.category !== "bidang" || Boolean(data.divisionId?.trim()),
    {
      message: "Pilih bidang untuk event kategori Bidang.",
      path: ["divisionId"],
    }
  );

export const attendanceSchema = z
  .object({
    eventId: z.string().trim().min(1),
    status: z.enum(["hadir", "izin", "sakit"]),
    notes: z.string().trim().max(500, "Catatan maksimal 500 karakter."),
    proofFileName: z.string().trim(),
  })
  .refine(
    (data) => data.status === "hadir" || data.notes.trim().length >= 5,
    {
      message: "Tuliskan alasan minimal 5 karakter untuk izin atau sakit.",
      path: ["notes"],
    }
  );

export type CreateEventFormInput = z.infer<typeof createEventSchema>;
export type AttendanceFormInput = z.infer<typeof attendanceSchema>;
