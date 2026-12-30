"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePasswordAction } from "../actions/auth.actions";

interface ChangePasswordFormProps {
  mustChangePassword: boolean;
}

export function ChangePasswordForm({
  mustChangePassword,
}: ChangePasswordFormProps) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password berhasil diperbarui.");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="rounded-2xl border-border/80">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold">
              Ubah Password Akun
            </CardTitle>
            <CardDescription className="text-xs">
              Gunakan minimal 8 karakter. Sesi lain milik akun ini akan keluar
              otomatis setelah password diperbarui.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPasswords((v) => !v)}
            className="cursor-pointer shrink-0 gap-1.5 text-xs"
          >
            {showPasswords ? (
              <>
                <EyeOff className="size-3.5" /> Sembunyikan
              </>
            ) : (
              <>
                <Eye className="size-3.5" /> Tampilkan
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {mustChangePassword && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <p>
              Anda sedang menggunakan password sementara. Silakan ganti password
              terlebih dahulu untuk melanjutkan ke portal.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="current-password" className="text-xs font-semibold">
              Password Saat Ini
            </Label>
            <Input
              id="current-password"
              type={showPasswords ? "text" : "password"}
              required
              autoComplete="current-password"
              disabled={submitting}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan password saat ini"
              className="h-10 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-password" className="text-xs font-semibold">
                Password Baru
              </Label>
              <Input
                id="new-password"
                type={showPasswords ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={submitting}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="confirm-password"
                className="text-xs font-semibold"
              >
                Konfirmasi Password Baru
              </Label>
              <Input
                id="confirm-password"
                type={showPasswords ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={submitting}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              disabled={submitting}
              className="h-9 cursor-pointer rounded-full px-5 text-xs font-semibold"
            >
              {submitting && <Loader2 className="size-3.5 animate-spin" />}
              <span>{submitting ? "Menyimpan..." : "Simpan Password"}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
