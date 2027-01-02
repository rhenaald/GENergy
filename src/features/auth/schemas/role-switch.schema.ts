import { z } from "zod";

export const switchActiveRoleSchema = z.object({
  userRoleId: z.string().trim().min(1, "Role tujuan wajib dipilih."),
});

export type SwitchActiveRoleInput = z.infer<typeof switchActiveRoleSchema>;
