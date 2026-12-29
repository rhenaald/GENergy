"use client";

import { useState, type FormEvent } from "react";
import { ResponsiveModal } from "@/components/ui/skiper";
import type { Division, EventCategory } from "@/types/genbi";

interface CreateEventModalProps {
  open: boolean;
  defaultCategory: EventCategory;
  defaultDivisionId: string;
  divisions: Division[];
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    description: string;
    category: EventCategory;
    divisionId?: string;
    eventDate: string;
    location: string;
    pointsReward: number;
  }) => void;
}

export function CreateEventModal({
  open,
  defaultCategory,
  defaultDivisionId,
  divisions,
  onClose,
  onCreate,
}: CreateEventModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EventCategory>(defaultCategory);
  const [divisionId, setDivisionId] = useState(defaultDivisionId);
  const [eventDate, setEventDate] = useState("2026-12-29T09:00");
  const [location, setLocation] = useState("");
  const [pointsReward, setPointsReward] = useState(12);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;
    onCreate({
      title,
      description,
      category,
      divisionId: category === "bidang" ? divisionId : undefined,
      eventDate: new Date(eventDate).toISOString(),
      location,
      pointsReward: Number(pointsReward) || 10,
    });
    setTitle("");
    setDescription("");
    setLocation("");
    onClose();
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Buat Event Baru"
      subtitle="Pilih kategori Bidang, GenBI, atau Bank Indonesia."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700">
              Judul Event
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Seminar Nasional Ekonomi Syariah"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Kategori Event
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            >
              <option value="bidang">Bidang</option>
              <option value="genbi">GenBI (Umum Komisariat)</option>
              <option value="bi">BI (Bank Indonesia)</option>
            </select>
          </div>

          {category === "bidang" && (
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Pilih Bidang
              </label>
              <select
                value={divisionId}
                onChange={(e) => setDivisionId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
              >
                {divisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Tanggal &amp; Waktu
            </label>
            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Lokasi / Platform
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Gedung Mandala Unsil / Zoom"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Poin Kehadiran
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={pointsReward}
              onChange={(e) => setPointsReward(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700">
              Deskripsi Singkat
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Informasi agenda, dresscode, atau ketentuan absensi..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] px-3.5 py-2 text-sm text-slate-900 focus:border-[#00338D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-full bg-[#00338D] px-5 py-2 text-xs font-bold text-white hover:bg-[#E31E24] cursor-pointer"
          >
            Publikasikan Event
          </button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
