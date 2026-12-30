"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DivisionDTO } from "@/types/shared";
import { createUserAction } from "../actions/user.actions";

interface CreateUserModalProps {
  open: boolean;
  divisions: DivisionDTO[];
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateUserModal({
  open,
  divisions,
  onClose,
  onSuccess,
}: CreateUserModalProps) {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [divisionId, setDivisionId] = useState(divisions[0]?.id ?? "");
  const [prodi, setProdi] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await createUserAction({
        username,
        name,
        email,
        divisionId,
        prodi,
        temporaryPassword,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setUsername("");
      setName("");
      setEmail("");
      setProdi("");
      setTemporaryPassword("");
      onSuccess();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Tambah Akun Anggota
          </DialogTitle>
          <DialogDescription className="text-xs">
            Akun baru otomatis mendapat role ANGGOTA pada divisi pilihan dan
            wajib mengganti password saat login pertama.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cu-npm" className="text-xs font-semibold">
                NPM
              </Label>
              <Input
                id="cu-npm"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="247006099"
                className="h-9 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cu-divisi" className="text-xs font-semibold">
                Divisi
              </Label>
              <Select
                value={divisionId}
                onValueChange={(value) => setDivisionId(value ?? "")}
              >
                <SelectTrigger id="cu-divisi" className="h-9 w-full rounded-xl">
                  <SelectValue placeholder="Pilih divisi" />
                </SelectTrigger>
                <SelectContent>
                  {divisions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cu-name" className="text-xs font-semibold">
              Nama Lengkap
            </Label>
            <Input
              id="cu-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Aulia Rahmawati"
              className="h-9 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cu-email" className="text-xs font-semibold">
              Email
            </Label>
            <Input
              id="cu-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@unsil.ac.id"
              className="h-9 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cu-prodi" className="text-xs font-semibold">
              Program Studi
            </Label>
            <Input
              id="cu-prodi"
              required
              value={prodi}
              onChange={(e) => setProdi(e.target.value)}
              placeholder="Informatika"
              className="h-9 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cu-pass" className="text-xs font-semibold">
              Password Sementara
            </Label>
            <Input
              id="cu-pass"
              type="password"
              required
              minLength={8}
              value={temporaryPassword}
              onChange={(e) => setTemporaryPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="h-9 rounded-xl"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="cursor-pointer rounded-full"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full px-5"
            >
              {submitting && <Loader2 className="size-3.5 animate-spin" />}
              <span>{submitting ? "Menyimpan..." : "Buat Akun"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
