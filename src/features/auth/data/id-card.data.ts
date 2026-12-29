import type { IdCardIdentity } from "../types/auth.types";

export const BARCODE_BARS = [
  3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 1, 4, 2, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1,
  2, 1, 3, 2,
] as const;

export const ID_CARD_PERIOD_LABEL = "2026/27";

export const ID_CARD_SOCIAL_HANDLE = "genbiunsil_";
export const ID_CARD_CONTACT_EMAIL = "genbiunsilofficial@gmail.com";

export const DEFAULT_ID_CARD_IDENTITY: IdCardIdentity = {
  fullName: "GenBIers",
  nim: "UNSIL",
  divisionName: "GenBI Komisariat Unsil",
  roleLabel: "GenBIers",
  prodi: "Energi untuk Negeri",
};
