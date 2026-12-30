"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Hash, Loader2, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { cn } from "@/lib/utils";
import { useLoginMutation } from "../hooks/use-auth-mutations";
import { loginSchema, type LoginInput } from "../schemas/auth.schema";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const isSubmitting = loginMutation.isPending;

  const onSubmit = async (values: LoginInput) => {
    try {
      await loginMutation.mutateAsync(values);
      router.replace("/portal");
      router.refresh();
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error && err.message.trim().length > 0
            ? err.message
            : "Tidak dapat terhubung ke server. Silakan coba lagi.",
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-md lg:col-span-6"
    >
      <div className="flex flex-col items-center text-center">
        <Image
          src="/images/logo-genbi-unsil.png"
          alt="Logo GenBI Universitas Siliwangi"
          width={56}
          height={56}
          className="h-14 w-14 object-contain"
        />

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Masuk ke akun Anda.
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Selamat datang di portal GenBI Unsil.
        </p>
      </div>

      {errors.root?.server?.message && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
        >
          {errors.root.server.message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-npm"
            className="text-xs font-semibold text-foreground"
          >
            NPM
          </label>
          <div className="relative mt-1.5">
            <Hash className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />
            <input
              id="login-npm"
              autoComplete="username"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? "login-npm-error" : undefined}
              placeholder="Masukkan NPM Anda"
              {...register("username")}
              className={cn(
                "w-full rounded-2xl border border-input bg-card py-3 pl-11 pr-4 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus:border-primary focus:outline-none disabled:opacity-60",
                errors.username && "border-destructive focus:border-destructive"
              )}
            />
          </div>
          <FieldError id="login-npm-error" message={errors.username?.message} />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="text-xs font-semibold text-foreground"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />
            <input
              id="login-password"
              autoComplete="current-password"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan password Anda"
              {...register("password")}
              className={cn(
                "w-full rounded-2xl border border-input bg-card py-3 pl-11 pr-11 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus:border-primary focus:outline-none disabled:opacity-60",
                errors.password && "border-destructive focus:border-destructive"
              )}
            />
            <button
              type="button"
              disabled={isSubmitting}
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-3 rounded-lg p-0.5 text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-60"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <FieldError
            id="login-password-error"
            message={errors.password?.message}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover cursor-pointer disabled:opacity-70"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? "Memverifikasi..." : "Masuk ke Portal"}</span>
        </button>
      </form>
    </motion.div>
  );
}
