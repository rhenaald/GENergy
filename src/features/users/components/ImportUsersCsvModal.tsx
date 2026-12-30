"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Upload } from "lucide-react";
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
import { importUsersCsvAction } from "../actions/user.actions";
import type { CsvImportResultDTO } from "../types/users.types";

interface ImportUsersCsvModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function parseCsvLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line, idx) => !(idx === 0 && line.toLowerCase().startsWith("npm,")))
    .map((line) => {
      const [username = "", name = "", email = "", divisionCode = "", prodi = ""] =
        line.split(",").map((cell) => cell.trim());
      return { username, name, email, divisionCode, prodi };
    });
}

export function ImportUsersCsvModal({
  open,
  onClose,
  onSuccess,
}: ImportUsersCsvModalProps) {
  const [csvText, setCsvText] = useState("");
  const [defaultPassword, setDefaultPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CsvImportResultDTO | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setResult(null);
    const rows = parseCsvLines(csvText);
    if (rows.length === 0) {
      setError("Masukkan minimal 1 baris data CSV.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await importUsersCsvAction({ defaultPassword, rows });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResult(res.data);
      if (res.data.createdCount > 0) {
        onSuccess();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Upload className="size-4 text-primary" />
            <span>Import Anggota via CSV</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Format tiap baris: <code>npm,nama,email,kode_divisi,prodi</code>{" "}
            (kode: BPH, SOSLINGMAS, PEND, EKRAF, BRANDING, MSDM, MEDINKOM).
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

          {result && (
            <div className="space-y-1 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <p className="font-semibold">
                Import selesai: {result.createdCount} dibuat,{" "}
                {result.skippedCount} dilewati.
              </p>
              {result.errors.length > 0 && (
                <ul className="list-disc pl-4 text-[11px] text-rose-700">
                  {result.errors.slice(0, 5).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="csv-pw" className="text-xs font-semibold">
              Password Sementara Default
            </Label>
            <Input
              id="csv-pw"
              type="password"
              required
              minLength={8}
              value={defaultPassword}
              onChange={(e) => setDefaultPassword(e.target.value)}
              placeholder="Minimal 8 karakter (wajib diganti saat login)"
              className="h-9 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="csv-body" className="text-xs font-semibold">
              Data CSV
            </Label>
            <textarea
              id="csv-body"
              rows={6}
              required
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="247006101,Budi Santoso,budi@unsil.ac.id,MEDINKOM,Informatika"
              className="w-full rounded-xl border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="cursor-pointer rounded-full"
            >
              Tutup
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full px-5"
            >
              {submitting && <Loader2 className="size-3.5 animate-spin" />}
              <span>{submitting ? "Mengimpor..." : "Mulai Import"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
