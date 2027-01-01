"use client";

import type { ReactNode } from "react";
import { ProgressProvider as BProgressProvider } from "@bprogress/next/app";

export function ProgressProvider({ children }: { children: ReactNode }) {
  return (
    <BProgressProvider
      height="3px"
      color="var(--primary)"
      options={{ showSpinner: false }}
      shallowRouting
    >
      {children}
    </BProgressProvider>
  );
}
