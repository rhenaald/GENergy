import { z } from "zod";
import { isSafeHttpUrl } from "@/lib/url";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul tugas minimal 3 karakter.")
    .max(150, "Judul tugas maksimal 150 karakter."),
  description: z
    .string()
    .trim()
    .max(1000, "Instruksi tugas maksimal 1000 karakter."),
  divisionId: z.string().trim(),
  deadline: z
    .string()
    .trim()
    .min(1, "Deadline wajib diisi.")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), {
      message: "Format deadline tidak valid.",
    }),
  maxPoints: z
    .number({ error: "Maksimal poin harus berupa angka." })
    .int("Maksimal poin harus bilangan bulat.")
    .min(1, "Maksimal poin minimal 1.")
    .max(50, "Maksimal poin maksimal 50."),
  submissionType: z.enum(["link", "file", "text"]),
});

export function createSubmitTaskSchema(
  submissionType: "link" | "file" | "text"
) {
  return z
    .object({
      taskId: z.string().trim().min(1),
      content: z.string().trim().max(2000, "Jawaban maksimal 2000 karakter."),
      fileName: z.string().trim(),
    })
    .superRefine((data, ctx) => {
      if (data.content.length === 0 && data.fileName.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Isi tautan/jawaban atau lampirkan file terlebih dahulu.",
        });
        return;
      }

      if (
        submissionType === "link" &&
        data.content.length > 0 &&
        !isSafeHttpUrl(data.content)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message:
            "Link harus berupa URL valid yang diawali http:// atau https://.",
        });
      }
    });
}

export function createGradeSubmissionSchema(maxPoints: number) {
  return z.object({
    submissionId: z.string().trim().min(1),
    score: z
      .number({ error: "Nilai harus berupa angka." })
      .int("Nilai harus bilangan bulat.")
      .min(0, "Nilai tidak boleh negatif.")
      .max(maxPoints, `Nilai maksimal ${maxPoints} poin.`),
    feedback: z.string().trim().max(1000, "Feedback maksimal 1000 karakter."),
  });
}

export type CreateTaskFormInput = z.infer<typeof createTaskSchema>;
export type SubmitTaskFormInput = z.infer<
  ReturnType<typeof createSubmitTaskSchema>
>;
export type GradeSubmissionFormInput = z.infer<
  ReturnType<typeof createGradeSubmissionSchema>
>;
