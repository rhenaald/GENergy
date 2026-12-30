import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export class ActionClientError extends Error {
  readonly fieldErrors?: Record<string, string>;

  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "ActionClientError";
    this.fieldErrors = fieldErrors;
  }
}

export async function unwrapActionResult<T = undefined>(
  promise: Promise<ActionResult<T>>
): Promise<T> {
  const result = await promise;
  if (!result.ok) {
    throw new ActionClientError(result.error, result.fieldErrors);
  }
  if ("data" in result) {
    return result.data;
  }
  return undefined as T;
}

export function applyServerFieldErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>
): boolean {
  if (!(error instanceof ActionClientError) || !error.fieldErrors) {
    return false;
  }
  const entries = Object.entries(error.fieldErrors);
  if (entries.length === 0) return false;

  for (const [field, message] of entries) {
    setError(field as Path<TFieldValues>, {
      type: "server",
      message,
    });
  }
  return true;
}
