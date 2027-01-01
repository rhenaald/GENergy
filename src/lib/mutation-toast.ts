import { toast } from "@/components/ui/toast";

export interface MutationToastContext {
  toastId: string;
}

export function beginMutationToast(loadingMessage: string): MutationToastContext {
  return {
    toastId: toast.add({
      title: loadingMessage,
      type: "loading",
      timeout: 0,
    }),
  };
}

export function resolveMutationToastSuccess(
  ctx: MutationToastContext | undefined,
  message: string
): void {
  if (ctx?.toastId) {
    toast.update(ctx.toastId, {
      title: message,
      type: "success",
      timeout: 5000,
    });
    return;
  }
  toast.add({ title: message, type: "success" });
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
  if (ctx?.toastId) {
    toast.update(ctx.toastId, {
      title: message,
      type: "error",
      timeout: 5000,
    });
    return;
  }
  toast.add({ title: message, type: "error" });
}
