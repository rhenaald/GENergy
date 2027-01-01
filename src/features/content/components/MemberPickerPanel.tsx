"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Scale, Search, Shuffle, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Division, User } from "@/types/genbi";
import { shuffleArray } from "../utils/content.utils";

interface MemberPickerPanelProps {
  users: User[];
  divisions: Division[];
  activeTeamByUser: Map<string, string[]>;
  selectedMembers: string[];
  onSelectedMembersChange: (members: string[]) => void;
}

export function MemberPickerPanel({
  users,
  divisions,
  activeTeamByUser,
  selectedMembers,
  onSelectedMembersChange,
}: MemberPickerPanelProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [randomCount, setRandomCount] = useState(2);
  const [distributeDivision, setDistributeDivision] = useState<string>("all");
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);

  const unassignedUsers = useMemo(
    () =>
      users.filter(
        (u) => !selectedMembers.includes(u.id) && !activeTeamByUser.has(u.id)
      ),
    [users, selectedMembers, activeTeamByUser]
  );

  const searchedUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const divName =
        divisions.find((d) => d.id === u.divisionId)?.name ?? "";
      return (
        u.fullName.toLowerCase().includes(q) ||
        divName.toLowerCase().includes(q)
      );
    });
  }, [users, divisions, search]);

  const toggleMember = (id: string) => {
    onSelectedMembersChange(
      selectedMembers.includes(id)
        ? selectedMembers.filter((m) => m !== id)
        : [...selectedMembers, id]
    );
    setPickerNotice(null);
  };

  const handleRandomPick = () => {
    if (unassignedUsers.length === 0) {
      setPickerNotice(
        "Semua anggota sudah terpilih atau tergabung di team aktif."
      );
      return;
    }
    const count = Math.max(1, Math.min(randomCount, unassignedUsers.length));
    const picked = shuffleArray(unassignedUsers)
      .slice(0, count)
      .map((u) => u.id);
    onSelectedMembersChange([...selectedMembers, ...picked]);
    setPickerNotice(
      `${picked.length} anggota acak ditambahkan dari ${unassignedUsers.length} yang belum masuk team.`
    );
  };

  const handleDistributeByDivision = () => {
    if (distributeDivision === "all") {
      const pickedIds: string[] = [];
      divisions.forEach((div) => {
        const pool = unassignedUsers.filter((u) => u.divisionId === div.id);
        if (pool.length > 0) pickedIds.push(shuffleArray(pool)[0].id);
      });
      if (pickedIds.length === 0) {
        setPickerNotice(
          "Tidak ada anggota yang belum masuk team di tiap divisi."
        );
        return;
      }
      onSelectedMembersChange([...selectedMembers, ...pickedIds]);
      setPickerNotice(
        `${pickedIds.length} anggota dipilih merata (1 per divisi dari yang belum masuk team).`
      );
      return;
    }

    const divPool = unassignedUsers.filter(
      (u) => u.divisionId === distributeDivision
    );
    const divName =
      divisions.find((d) => d.id === distributeDivision)?.name ?? "Divisi";
    if (divPool.length === 0) {
      setPickerNotice(
        `Semua anggota ${divName} sudah terpilih atau masuk team aktif.`
      );
      return;
    }
    const picked = shuffleArray(divPool)[0];
    onSelectedMembersChange([...selectedMembers, picked.id]);
    setPickerNotice(
      `+1 anggota dari ${divName} ditambahkan (${picked.fullName}).`
    );
  };

  return (
    <div className="space-y-2.5 lg:col-span-6">
      <div className="flex items-center justify-between">
        <FieldLabel className="text-xs font-semibold">
          Pilih Anggota Team ({selectedMembers.length} dipilih)
        </FieldLabel>
        {selectedMembers.length > 0 && (
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => {
              onSelectedMembersChange([]);
              setPickerNotice(null);
            }}
            className="h-auto cursor-pointer p-0 text-[11px] font-semibold text-destructive"
          >
            Reset Pilihan
          </Button>
        )}
      </div>

      {selectedMembers.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedMembers.map((id) => {
            const u = users.find((usr) => usr.id === id);
            if (!u) return null;
            return (
              <Badge
                key={id}
                variant="secondary"
                className="gap-1 border border-primary/20 bg-accent py-0.5 pl-2.5 pr-1 text-[11px] font-semibold text-accent-foreground"
              >
                <span>{u.fullName}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => toggleMember(id)}
                  aria-label={`Hapus ${u.fullName}`}
                  className="size-4 cursor-pointer rounded-full text-accent-foreground hover:bg-primary/10"
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            );
          })}
        </div>
      )}

      <div className="relative">
        <Button
          type="button"
          variant="outline"
          onClick={() => setDropdownOpen((v) => !v)}
          className="h-10 w-full cursor-pointer justify-between rounded-xl bg-secondary px-3.5 text-left text-xs font-normal text-foreground hover:border-primary"
        >
          <span className="truncate">
            {selectedMembers.length === 0
              ? "Cari & pilih anggota team..."
              : `${selectedMembers.length} anggota dipilih — klik untuk tambah/ubah`}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              dropdownOpen && "rotate-180"
            )}
          />
        </Button>

        {dropdownOpen && (
          <div className="mt-1.5 rounded-2xl border border-border bg-card p-2 shadow-lg">
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 z-10 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau divisi..."
                className="h-8 rounded-xl bg-secondary pl-8 pr-3 text-xs"
              />
            </div>

            <div
              role="listbox"
              aria-multiselectable="true"
              aria-label="Daftar anggota"
              className="max-h-44 space-y-1 overflow-y-auto pr-1"
            >
              {searchedUsers.length === 0 ? (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  Anggota tidak ditemukan.
                </p>
              ) : (
                searchedUsers.map((u) => {
                  const selected = selectedMembers.includes(u.id);
                  const divName =
                    divisions.find((d) => d.id === u.divisionId)?.name ?? "";
                  const activeTeams = activeTeamByUser.get(u.id);
                  return (
                    <div
                      key={u.id}
                      onClick={() => toggleMember(u.id)}
                      role="option"
                      aria-selected={selected}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleMember(u.id);
                        }
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                        selected
                          ? "bg-accent text-accent-foreground hover:bg-accent/80"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{u.fullName}</p>
                        <p className="truncate text-[10px] font-normal text-muted-foreground">
                          {divName}
                          {activeTeams && activeTeams.length > 0
                            ? ` • Sudah di ${activeTeams.join(", ")}`
                            : " • Belum masuk team"}
                        </p>
                      </div>
                      <Checkbox
                        checked={selected}
                        tabIndex={-1}
                        aria-hidden
                        className="pointer-events-none"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2.5 rounded-2xl border border-border bg-secondary p-3">
        <span className="text-[11px] font-semibold text-muted-foreground">
          Bantuan Pilih Otomatis ({unassignedUsers.length} belum masuk team)
        </span>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Input
              type="number"
              min={1}
              value={randomCount}
              onChange={(e) =>
                setRandomCount(Math.max(1, Number(e.target.value) || 1))
              }
              aria-label="Jumlah anggota acak"
              className="h-8 w-14 shrink-0 rounded-xl bg-card px-2 text-center text-xs font-semibold"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleRandomPick}
              className="h-8 flex-1 cursor-pointer gap-1.5 whitespace-nowrap rounded-xl bg-card text-xs font-semibold hover:border-primary hover:text-primary"
            >
              <Shuffle className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>Acak Belum Terpilih</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <Select
              value={distributeDivision}
              onValueChange={(value) => setDistributeDivision(value ?? "all")}
            >
              <SelectTrigger className="h-8 min-w-0 flex-1 rounded-xl bg-card text-xs">
                <SelectValue>
                  {(val: string | null) =>
                    !val || val === "all"
                      ? "Semua Divisi (1/divisi)"
                      : divisions.find((d) => d.id === val)?.name ?? val
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Divisi (1/divisi)</SelectItem>
                {divisions.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              onClick={handleDistributeByDivision}
              className="h-8 shrink-0 cursor-pointer gap-1 whitespace-nowrap rounded-xl bg-card text-xs font-semibold hover:border-primary hover:text-primary"
            >
              <Scale className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>
                {distributeDivision === "all" ? "1 / Divisi" : "+1 dari Biro"}
              </span>
            </Button>
          </div>
        </div>

        {pickerNotice && (
          <p className="text-[11px] font-medium text-primary">{pickerNotice}</p>
        )}
      </div>
    </div>
  );
}
