import { z } from "zod";
import { isSafeHttpUrl } from "@/lib/url";

export const createTeamSchema = z.object({
  teamName: z
    .string()
    .trim()
    .min(2, "Nama team minimal 2 karakter.")
    .max(100, "Nama team maksimal 100 karakter."),
  pointsReward: z
    .number({ error: "Poin reward harus berupa angka." })
    .int("Poin reward harus bilangan bulat.")
    .min(5, "Poin reward minimal 5.")
    .max(50, "Poin reward maksimal 50."),
  theme: z.string().trim().max(150, "Tema maksimal 150 karakter."),
  description: z.string().trim().max(1000, "Deskripsi maksimal 1000 karakter."),
  briefDeadline: z.string().trim(),
  contentDeadline: z.string().trim(),
  memberIds: z
    .array(z.string().min(1))
    .min(1, "Pilih minimal 1 anggota team."),
});

export const themeDeadlineSchema = z.object({
  theme: z.string().trim().max(150, "Tema maksimal 150 karakter."),
  description: z.string().trim().max(1000, "Deskripsi maksimal 1000 karakter."),
  briefDeadline: z.string().trim(),
  contentDeadline: z.string().trim(),
});

export const briefSchema = z.object({
  summary: z
    .string()
    .trim()
    .min(10, "Ringkasan konsep minimal 10 karakter.")
    .max(2000, "Ringkasan konsep maksimal 2000 karakter."),
  targetPlatform: z
    .string()
    .trim()
    .min(2, "Target platform wajib diisi.")
    .max(120, "Target platform maksimal 120 karakter."),
  refLink: z
    .string()
    .trim()
    .refine((val) => val === "" || isSafeHttpUrl(val), {
      message: "Link referensi harus diawali http:// atau https://.",
    }),
  fileName: z.string().trim(),
});

export const reviewBriefSchema = z
  .object({
    decision: z.enum(["brief_acc", "revision"]),
    feedback: z.string().trim().max(1000, "Catatan maksimal 1000 karakter."),
  })
  .refine(
    (data) =>
      data.decision !== "revision" || data.feedback.trim().length >= 5,
    {
      message: "Tuliskan alasan revisi minimal 5 karakter.",
      path: ["feedback"],
    }
  );

export const finalSubmitSchema = z.object({
  contentLink: z
    .string()
    .trim()
    .min(1, "Link hasil konten wajib diisi.")
    .refine(isSafeHttpUrl, {
      message:
        "Link hasil konten harus berupa URL valid http:// atau https://.",
    }),
  caption: z.string().trim().max(2200, "Caption maksimal 2200 karakter."),
  fileName: z.string().trim(),
});

export const batchBucketSchema = z.object({
  teamName: z
    .string()
    .trim()
    .min(1, "Nama team wajib diisi.")
    .max(100, "Nama team maksimal 100 karakter."),
  memberIds: z.array(z.string().min(1)),
});

export const batchGeneratorSchema = z.object({
  batchMode: z.enum(["team_count", "per_team"]),
  batchTeamCount: z
    .number({ error: "Jumlah team harus berupa angka." })
    .int("Jumlah team harus bilangan bulat.")
    .min(1, "Minimal 1 team.")
    .max(50, "Maksimal 50 team."),
  batchMembersPerTeam: z
    .number({ error: "Target orang harus berupa angka." })
    .int("Target orang harus bilangan bulat.")
    .min(1, "Minimal 1 orang/team.")
    .max(100, "Maksimal 100 orang/team."),
  batchPrefix: z
    .string()
    .trim()
    .min(1, "Prefix nama team wajib diisi.")
    .max(40, "Prefix maksimal 40 karakter."),
  batchNaming: z.enum(["number", "alpha"]),
  batchAnchorDivision: z.string().trim(),
  batchIncludeAssigned: z.boolean(),
  batchBriefDeadline: z.string().trim(),
  batchContentDeadline: z.string().trim(),
  pointsReward: z
    .number({ error: "Poin reward harus berupa angka." })
    .int("Poin reward harus bilangan bulat.")
    .min(5, "Poin reward minimal 5.")
    .max(50, "Poin reward maksimal 50."),
  previewBuckets: z.array(batchBucketSchema),
});

export type CreateTeamFormInput = z.infer<typeof createTeamSchema>;
export type ThemeDeadlineFormInput = z.infer<typeof themeDeadlineSchema>;
export type BriefFormInput = z.infer<typeof briefSchema>;
export type ReviewBriefFormInput = z.infer<typeof reviewBriefSchema>;
export type FinalSubmitFormInput = z.infer<typeof finalSubmitSchema>;
export type BatchGeneratorFormInput = z.infer<typeof batchGeneratorSchema>;
