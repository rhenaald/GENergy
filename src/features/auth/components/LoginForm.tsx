"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Hash, Loader2, Lock } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "../hooks/use-auth-mutations";
import { loginSchema, type LoginInput } from "../schemas/auth.schema";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLoginMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const isSubmitting = loginMutation.isPending;

  const onSubmit = async (values: LoginInput) => {
    try {
      await loginMutation.mutateAsync(values);
      router.replace("/select-role");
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
        <Alert
          variant="destructive"
          className="mt-5 rounded-2xl border-destructive/30 bg-destructive/10 px-4 py-3"
        >
          <AlertCircle />
          <AlertDescription className="text-xs font-medium">
            {errors.root.server.message}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6">
        <FieldGroup>
          <Controller
            control={control}
            name="username"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel
                  htmlFor="login-npm"
                  className="text-xs font-semibold text-foreground"
                >
                  NPM
                </FieldLabel>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    {...field}
                    id="login-npm"
                    autoComplete="username"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    placeholder="Masukkan NPM Anda"
                    className="h-11 rounded-2xl bg-card pl-11 pr-4 text-sm shadow-2xs"
                  />
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel
                  htmlFor="login-password"
                  className="text-xs font-semibold text-foreground"
                >
                  Password
                </FieldLabel>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    {...field}
                    id="login-password"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    type={showPassword ? "text" : "password"}
                    placeholder="Masukkan password Anda"
                    className="h-11 rounded-2xl bg-card pl-11 pr-11 text-sm shadow-2xs"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={isSubmitting}
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Tampilkan password"
                    }
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-12 w-full cursor-pointer gap-2 rounded-full text-sm font-bold shadow-sm"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isSubmitting ? "Memverifikasi..." : "Masuk ke Portal"}</span>
          </Button>
        </FieldGroup>
      </form>
    </motion.div>
  );
}
