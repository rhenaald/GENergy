import { toast } from "sonner";

export interface MutationToastContext {
  toastId: string | number;
}

export function beginMutationToast(loadingMessage: string): MutationToastContext {
  return { toastId: toast.loading(loadingMessage) };
}

export function resolveMutationToastSuccess(
  ctx: MutationToastContext | undefined,
  message: string
): void {
  toast.success(message, { id: ctx?.toastId });
}

export function resolveMutationToastError(
  ctx: MutationToastContext | undefined,
  error: unknown,
  fallback = "Terjadi kesalahan. Silakan coba lagi."
): void {
  const message =
    error instanceof Error && error.message.trim().length > 0
      ? error.message
      : fallback;
  toast.error(message, { id: ctx?.toastId });
}
