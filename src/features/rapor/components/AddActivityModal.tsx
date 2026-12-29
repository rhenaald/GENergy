"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { FileUp } from "lucide-react";
import { ResponsiveModal } from "@/components/ui/skiper";

interface AddActivityModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (payload: {
    type: "kesibukan" | "prestasi";
    title: string;
    categoryOrLevel: string;
    organizer?: string;
    periodOrYear: string;
    fileName?: string;
    proofImageUrl?: string;
  }) => void;
}

export function AddActivityModal({
  open,
  onClose,
  onAdd,
}: AddActivityModalProps) {
  const [actType, setActType] = useState<"kesibukan" | "prestasi">("prestasi");
  const [actTitle, setActTitle] = useState("");
  const [actCat, setActCat] = useState("Nasional");
  const [actOrganizer, setActOrganizer] = useState("");
  const [actYear, setActYear] = useState("2026");
  const [actFile, setActFile] = useState("");
  const [actPhotoUrl, setActPhotoUrl] = useState("");

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setActFile("");
      setActPhotoUrl("");
      return;
    }
    setActFile(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setActPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    onAdd({
      type: actType,
      title: actTitle.trim(),
      categoryOrLevel: actCat,
      organizer: actOrganizer.trim() || undefined,
      periodOrYear: actYear,
      fileName: actFile || undefined,
      proofImageUrl: actPhotoUrl || undefined,
    });
    setActTitle("");
    setActOrganizer("");
    setActFile("");
    setActPhotoUrl("");
    onClose();
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Tambah Rekam Jejak"
      subtitle="Catat prestasi atau kesibukan terbaru Anda di luar/dalam kampus."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-semibold text-slate-700">
            Kategori
          </label>
          <select
            value={actType}
            onChange={(e) => {
              const next = e.target.value as "kesibukan" | "prestasi";
              setActType(next);
              setActCat(
                next === "prestasi" ? "Nasional" : "Organisasi / Kepanitiaan"
              );
            }}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
          >
            <option value="prestasi">Prestasi Anggota</option>
            <option value="kesibukan">Data Kesibukan (Magang/Panitia)</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            {actType === "prestasi"
              ? "Nama Prestasi"
              : "Nama Kesibukan / Kegiatan"}
          </label>
          <input
            required
            value={actTitle}
            onChange={(e) => setActTitle(e.target.value)}
            placeholder={
              actType === "prestasi"
                ? "Contoh: Juara 1 Lomba Esai Nasional"
                : "Contoh: Magang Kampus Merdeka / Panitia PKKMB"
            }
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              {actType === "prestasi" ? "Tingkat" : "Jenis Kesibukan"}
            </label>
            <select
              value={actCat}
              onChange={(e) => setActCat(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            >
              {actType === "prestasi" ? (
                <>
                  <option value="Kampus / Universitas">
                    Kampus / Universitas
                  </option>
                  <option value="Regional / Wilayah">Regional / Wilayah</option>
                  <option value="Nasional">Nasional</option>
                  <option value="Internasional">Internasional</option>
                </>
              ) : (
                <>
                  <option value="Organisasi / Kepanitiaan">
                    Organisasi / Kepanitiaan
                  </option>
                  <option value="Magang / Kerja">Magang / Kerja</option>
                  <option value="Volunteer / Pengabdian">
                    Volunteer / Pengabdian
                  </option>
                  <option value="Lainnya">Lainnya</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Tahun / Periode
            </label>
            <input
              value={actYear}
              onChange={(e) => setActYear(e.target.value)}
              placeholder="2026"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Tempat / Penyelenggara
          </label>
          <input
            required
            value={actOrganizer}
            onChange={(e) => setActOrganizer(e.target.value)}
            placeholder="Contoh: Bank Indonesia / Kemdikbud / Universitas Siliwangi"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm focus:border-[#00338D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">
            Bukti Foto
          </label>
          <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-slate-600 hover:border-[#00338D]">
            <FileUp className="h-4 w-4 shrink-0 text-[#00338D]" />
            <span className="truncate">
              {actFile || "Upload bukti foto (JPG, PNG, WEBP)"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </label>
          {actPhotoUrl && (
            <Image
              src={actPhotoUrl}
              alt="Preview bukti foto"
              width={144}
              height={96}
              unoptimized
              className="mt-2 h-24 w-36 rounded-xl border border-slate-200 object-cover"
            />
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00266B] cursor-pointer"
          >
            Simpan Data
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
