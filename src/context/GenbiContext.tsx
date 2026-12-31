"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { SEED_STATE } from "@/data/seed";
import {
  ActivityRecord,
  Attendance,
  ContentBmEvaluation,
  ContentBrief,
  ContentInsight,
  ContentProject,
  ContentSubmission,
  EventCategory,
  GenbiEvent,
  GenbiState,
  Role,
  Task,
  TaskSubmission,
  User,
} from "@/types/genbi";

const STORAGE_KEY = "genergy_unsil_state_v1";
const AUTH_KEY = "genergy_unsil_auth_v1";

interface GenbiContextValue {
  state: GenbiState;
  currentUser: User;
  isAuthenticated: boolean;
  isHydrated: boolean;
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  loginAsRole: (role: Role) => void;
  registerMember: (input: {
    nim: string;
    fullName: string;
    email: string;
    prodi: string;
    divisionId: string;
  }) => void;
  logout: () => void;
  switchUser: (userId: string) => void;
  switchRoleDemo: (role: Role) => void;
  updateUserRole: (userId: string, role: Role) => void;
  createEvent: (input: {
    title: string;
    description: string;
    category: EventCategory;
    divisionId?: string;
    eventDate: string;
    location: string;
    pointsReward: number;
  }) => void;
  toggleEventAttendance: (eventId: string) => void;
  submitAttendance: (input: {
    eventId: string;
    status: "hadir" | "izin" | "sakit";
    notes: string;
    proofFileName: string;
  }) => void;
  verifyAttendance: (attendanceId: string, decision: "approved" | "rejected") => void;
  createTask: (input: {
    title: string;
    description: string;
    divisionId?: string;
    deadline: string;
    maxPoints: number;
    submissionType: "link" | "file" | "text";
  }) => void;
  submitTask: (input: {
    taskId: string;
    content: string;
    fileName?: string;
  }) => void;
  gradeTaskSubmission: (
    submissionId: string,
    score: number,
    feedback: string
  ) => void;
  createContentProject: (input: {
    teamName: string;
    theme: string;
    description: string;
    divisionId?: string;
    memberIds: string[];
    briefDeadline?: string;
    contentDeadline?: string;
    pointsReward: number;
  }) => void;
  createContentProjectsBatch: (
    inputs: {
      teamName: string;
      theme: string;
      description: string;
      divisionId?: string;
      memberIds: string[];
      briefDeadline?: string;
      contentDeadline?: string;
      pointsReward: number;
    }[]
  ) => void;
  updateContentTheme: (
    projectId: string,
    theme: string,
    description: string,
    briefDeadline?: string,
    contentDeadline?: string
  ) => void;
  submitContentBrief: (projectId: string, brief: Omit<ContentBrief, "submittedAt" | "submittedBy">) => void;
  reviewContentBrief: (
    projectId: string,
    decision: "brief_acc" | "revision",
    feedback: string
  ) => void;
  submitFinalContent: (
    projectId: string,
    submission: Omit<ContentSubmission, "submittedAt" | "submittedBy">
  ) => void;
  saveProductionAttendance: (
    projectId: string,
    presentMemberIds: string[]
  ) => void;
  submitDraftForReview: (projectId: string, previewLink: string) => void;
  reviewContentDraft: (
    projectId: string,
    decision: "draft_approved" | "brief_acc",
    feedback: string
  ) => void;
  submitContentInsight: (
    projectId: string,
    insight: Omit<ContentInsight, "submittedAt" | "submittedBy">
  ) => void;
  saveBmEvaluation: (
    projectId: string,
    scores: {
      insightScore: number;
      qualityScore: number;
      materialScore: number;
      timelinessScore: number;
    }
  ) => void;
  completeContentProject: (projectId: string) => void;
  addActivityRecord: (input: Omit<ActivityRecord, "id" | "userId" | "verified">) => void;
  updateCurrentProfile: (input: {
    fullName: string;
    email: string;
    prodi: string;
  }) => void;
  updateCurrentPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const GenbiContext = createContext<GenbiContextValue | null>(null);

export function GenbiProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GenbiState>(SEED_STATE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GenbiState;
        if (parsed && parsed.users && parsed.events) {
          setState(parsed);
        }
      }
      const savedAuth = localStorage.getItem(AUTH_KEY);
      if (savedAuth === "true") {
        setIsAuthenticated(true);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state, isHydrated]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? state.users[0];

  const login: GenbiContextValue["login"] = (identifier, password) => {
    const clean = identifier.trim().toLowerCase();
    if (!clean || !password.trim()) {
      return { ok: false, error: "Masukkan NPM dan PIN/Password." };
    }
    const found = state.users.find((u) => u.nim.toLowerCase() === clean);
    if (!found) {
      return {
        ok: false,
        error: "NPM tidak terdaftar pada sistem GenBI Unsil.",
      };
    }
    if (found.password && found.password !== password) {
      return {
        ok: false,
        error: "PIN / Password tidak sesuai.",
      };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    setIsAuthenticated(true);
    try {
      localStorage.setItem(AUTH_KEY, "true");
    } catch {
      // ignore
    }
    return { ok: true };
  };

  const loginAsRole = (role: Role) => {
    const target = state.users.find((u) => u.role === role);
    if (target) {
      setState((prev) => ({ ...prev, currentUserId: target.id }));
    }
    setIsAuthenticated(true);
    try {
      localStorage.setItem(AUTH_KEY, "true");
    } catch {
      // ignore
    }
  };

  const registerMember: GenbiContextValue["registerMember"] = (input) => {
    const initials = input.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? "")
      .join("");
    const newUser: User = {
      id: `u-anggota-${Date.now()}`,
      nim: input.nim.trim(),
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      role: "anggota",
      divisionId: input.divisionId,
      avatarInitials: initials || "GB",
      points: 10,
      prodi: input.prodi.trim() || "Mahasiswa Unsil",
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    setIsAuthenticated(true);
    try {
      localStorage.setItem(AUTH_KEY, "true");
    } catch {
      // ignore
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
  };

  const switchUser = (userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
  };

  const switchRoleDemo = (role: Role) => {
    const target = state.users.find((u) => u.role === role);
    if (target) {
      setState((prev) => ({ ...prev, currentUserId: target.id }));
    }
  };

  const updateUserRole = (userId: string, role: Role) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
    }));
  };

  const createEvent: GenbiContextValue["createEvent"] = (input) => {
    const newEvent: GenbiEvent = {
      id: `ev-${Date.now()}`,
      title: input.title,
      description: input.description,
      category: input.category,
      divisionId: input.category === "bidang" ? input.divisionId : undefined,
      eventDate: input.eventDate,
      location: input.location,
      attendanceOpen: true,
      pointsReward: input.pointsReward,
      createdBy: currentUser.id,
    };
    setState((prev) => ({ ...prev, events: [newEvent, ...prev.events] }));
  };

  const toggleEventAttendance = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) =>
        ev.id === eventId ? { ...ev, attendanceOpen: !ev.attendanceOpen } : ev
      ),
    }));
  };

  const submitAttendance: GenbiContextValue["submitAttendance"] = (input) => {
    setState((prev) => {
      const alreadyHadApproved = prev.attendances.some(
        (a) =>
          a.eventId === input.eventId &&
          a.userId === currentUser.id &&
          a.verificationStatus === "approved" &&
          a.status === "hadir"
      );
      const ev = prev.events.find((e) => e.id === input.eventId);
      const reward =
        !alreadyHadApproved && input.status === "hadir" && ev
          ? ev.pointsReward
          : 0;

      const newAttendance: Attendance = {
        id: `att-${Date.now()}`,
        eventId: input.eventId,
        userId: currentUser.id,
        status: input.status,
        verificationStatus: "approved",
        notes: input.notes,
        proofFileName: input.proofFileName || "bukti_kehadiran.jpg",
        submittedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        attendances: [
          newAttendance,
          ...prev.attendances.filter(
            (a) => !(a.eventId === input.eventId && a.userId === currentUser.id)
          ),
        ],
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, points: u.points + reward } : u
        ),
      };
    });
  };

  const verifyAttendance: GenbiContextValue["verifyAttendance"] = (
    attendanceId,
    decision
  ) => {
    setState((prev) => {
      const target = prev.attendances.find((a) => a.id === attendanceId);
      if (!target) return prev;
      const ev = prev.events.find((e) => e.id === target.eventId);
      const shouldAward =
        decision === "approved" &&
        target.verificationStatus !== "approved" &&
        target.status === "hadir";
      const reward = shouldAward && ev ? ev.pointsReward : 0;

      return {
        ...prev,
        attendances: prev.attendances.map((a) =>
          a.id === attendanceId ? { ...a, verificationStatus: decision } : a
        ),
        users: prev.users.map((u) =>
          u.id === target.userId ? { ...u, points: u.points + reward } : u
        ),
      };
    });
  };

  const createTask: GenbiContextValue["createTask"] = (input) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: input.title,
      description: input.description,
      divisionId: input.divisionId || undefined,
      deadline: input.deadline,
      maxPoints: input.maxPoints,
      createdBy: currentUser.id,
      submissionType: input.submissionType,
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const submitTask: GenbiContextValue["submitTask"] = (input) => {
    const newSub: TaskSubmission = {
      id: `ts-${Date.now()}`,
      taskId: input.taskId,
      userId: currentUser.id,
      content: input.content,
      fileName: input.fileName,
      status: "submitted",
      submittedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      taskSubmissions: [
        newSub,
        ...prev.taskSubmissions.filter(
          (s) => !(s.taskId === input.taskId && s.userId === currentUser.id)
        ),
      ],
    }));
  };

  const gradeTaskSubmission: GenbiContextValue["gradeTaskSubmission"] = (
    submissionId,
    score,
    feedback
  ) => {
    setState((prev) => {
      const target = prev.taskSubmissions.find((s) => s.id === submissionId);
      if (!target) return prev;
      const previousScore = target.status === "graded" ? target.score ?? 0 : 0;
      const delta = score - previousScore;

      return {
        ...prev,
        taskSubmissions: prev.taskSubmissions.map((s) =>
          s.id === submissionId
            ? { ...s, status: "graded", score, feedback }
            : s
        ),
        users: prev.users.map((u) =>
          u.id === target.userId
            ? { ...u, points: Math.max(0, u.points + delta) }
            : u
        ),
      };
    });
  };

  const createContentProject: GenbiContextValue["createContentProject"] = (
    input
  ) => {
    const newProject: ContentProject = {
      id: `cp-${Date.now()}`,
      teamName: input.teamName,
      theme: input.theme,
      description: input.description,
      divisionId: input.divisionId,
      memberIds: input.memberIds,
      briefDeadline: input.briefDeadline,
      contentDeadline: input.contentDeadline,
      status: "draft_brief",
      pointsReward: input.pointsReward,
      createdBy: currentUser.id,
    };
    setState((prev) => ({
      ...prev,
      contentProjects: [newProject, ...prev.contentProjects],
    }));
  };

  const createContentProjectsBatch: GenbiContextValue["createContentProjectsBatch"] = (
    inputs
  ) => {
    const baseTime = Date.now();
    const newProjects: ContentProject[] = inputs.map((input, idx) => ({
      id: `cp-${baseTime}-${idx}`,
      teamName: input.teamName,
      theme: input.theme,
      description: input.description,
      divisionId: input.divisionId,
      memberIds: input.memberIds,
      briefDeadline: input.briefDeadline,
      contentDeadline: input.contentDeadline,
      status: "draft_brief",
      pointsReward: input.pointsReward,
      createdBy: currentUser.id,
    }));
    setState((prev) => ({
      ...prev,
      contentProjects: [...newProjects, ...prev.contentProjects],
    }));
  };

  const updateContentTheme: GenbiContextValue["updateContentTheme"] = (
    projectId,
    theme,
    description,
    briefDeadline,
    contentDeadline
  ) => {
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId
          ? {
              ...cp,
              theme,
              description,
              ...(briefDeadline !== undefined ? { briefDeadline } : {}),
              ...(contentDeadline !== undefined ? { contentDeadline } : {}),
            }
          : cp
      ),
    }));
  };

  const submitContentBrief: GenbiContextValue["submitContentBrief"] = (
    projectId,
    brief
  ) => {
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId
          ? {
              ...cp,
              status: "review_brief",
              brief: {
                ...brief,
                submittedAt: new Date().toISOString(),
                submittedBy: currentUser.id,
              },
            }
          : cp
      ),
    }));
  };

  const reviewContentBrief: GenbiContextValue["reviewContentBrief"] = (
    projectId,
    decision,
    feedback
  ) => {
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId
          ? { ...cp, status: decision, adminFeedback: feedback }
          : cp
      ),
    }));
  };

  const submitFinalContent: GenbiContextValue["submitFinalContent"] = (
    projectId,
    submission
  ) => {
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId
          ? {
              ...cp,
              status: "content_submitted",
              submission: {
                ...submission,
                submittedAt: new Date().toISOString(),
                submittedBy: currentUser.id,
              },
            }
          : cp
      ),
    }));
  };

  const saveProductionAttendance: GenbiContextValue["saveProductionAttendance"] =
    (projectId, presentMemberIds) => {
      setState((prev) => ({
        ...prev,
        contentProjects: prev.contentProjects.map((cp) =>
          cp.id === projectId
            ? { ...cp, productionPresentIds: presentMemberIds }
            : cp
        ),
      }));
    };

  const submitDraftForReview: GenbiContextValue["submitDraftForReview"] = (
    projectId,
    previewLink
  ) => {
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId
          ? {
              ...cp,
              status: "review_draft",
              draftReview: {
                previewLink,
                submittedAt: new Date().toISOString(),
                submittedBy: currentUser.id,
              },
            }
          : cp
      ),
    }));
  };

  const reviewContentDraft: GenbiContextValue["reviewContentDraft"] = (
    projectId,
    decision,
    feedback
  ) => {
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId
          ? {
              ...cp,
              status: decision,
              adminFeedback: feedback,
              draftReview: cp.draftReview
                ? { ...cp.draftReview, feedback }
                : undefined,
            }
          : cp
      ),
    }));
  };

  const submitContentInsight: GenbiContextValue["submitContentInsight"] = (
    projectId,
    insight
  ) => {
    setState((prev) => {
      const target = prev.contentProjects.find((cp) => cp.id === projectId);
      const shouldAward = target && target.status !== "completed";
      return {
        ...prev,
        contentProjects: prev.contentProjects.map((cp) =>
          cp.id === projectId
            ? {
                ...cp,
                status: "completed",
                insight: {
                  ...insight,
                  submittedAt: new Date().toISOString(),
                  submittedBy: currentUser.id,
                },
              }
            : cp
        ),
        users: shouldAward
          ? prev.users.map((u) =>
              target.memberIds.includes(u.id)
                ? { ...u, points: u.points + target.pointsReward }
                : u
            )
          : prev.users,
      };
    });
  };

  const saveBmEvaluation: GenbiContextValue["saveBmEvaluation"] = (
    projectId,
    scores
  ) => {
    const finalScore = Number(
      (
        scores.insightScore * 0.3 +
        scores.qualityScore * 0.25 +
        scores.materialScore * 0.25 +
        scores.timelinessScore * 0.2
      ).toFixed(1)
    );
    const predicate =
      finalScore >= 80
        ? "Sangat baik"
        : finalScore >= 75
        ? "Baik"
        : finalScore >= 60
        ? "Cukup"
        : "Perlu evaluasi";
    const bmEvaluation: ContentBmEvaluation = {
      ...scores,
      finalScore,
      predicate,
      evaluatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      contentProjects: prev.contentProjects.map((cp) =>
        cp.id === projectId ? { ...cp, bmEvaluation } : cp
      ),
    }));
  };

  const completeContentProject = (projectId: string) => {
    setState((prev) => {
      const target = prev.contentProjects.find((cp) => cp.id === projectId);
      if (!target || target.status === "completed") return prev;
      return {
        ...prev,
        contentProjects: prev.contentProjects.map((cp) =>
          cp.id === projectId ? { ...cp, status: "completed" } : cp
        ),
        users: prev.users.map((u) =>
          target.memberIds.includes(u.id)
            ? { ...u, points: u.points + target.pointsReward }
            : u
        ),
      };
    });
  };

  const addActivityRecord: GenbiContextValue["addActivityRecord"] = (input) => {
    const newRecord: ActivityRecord = {
      ...input,
      id: `act-${Date.now()}`,
      userId: currentUser.id,
      verified: true,
    };
    setState((prev) => ({
      ...prev,
      activities: [newRecord, ...prev.activities],
    }));
  };

  const updateCurrentProfile: GenbiContextValue["updateCurrentProfile"] = (
    input
  ) => {
    const cleanName = input.fullName.trim();
    if (!cleanName) return;
    const parts = cleanName.split(/\s+/);
    const initials = (
      (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")
    ).toUpperCase();

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              fullName: cleanName,
              email: input.email.trim() || u.email,
              prodi: input.prodi.trim() || u.prodi,
              avatarInitials: initials || u.avatarInitials,
            }
          : u
      ),
    }));
  };

  const updateCurrentPassword: GenbiContextValue["updateCurrentPassword"] = (
    currentPassword,
    newPassword
  ) => {
    if (newPassword.trim().length < 6) {
      return { ok: false, error: "Password baru minimal 6 karakter." };
    }
    if (currentUser.password && currentUser.password !== currentPassword) {
      return { ok: false, error: "Password saat ini tidak sesuai." };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword } : u
      ),
    }));
    return { ok: true };
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(SEED_STATE);
  };

  return (
    <GenbiContext.Provider
      value={{
        state,
        currentUser,
        isAuthenticated,
        isHydrated,
        login,
        loginAsRole,
        registerMember,
        logout,
        switchUser,
        switchRoleDemo,
        updateUserRole,
        createEvent,
        toggleEventAttendance,
        submitAttendance,
        verifyAttendance,
        createTask,
        submitTask,
        gradeTaskSubmission,
        createContentProject,
        createContentProjectsBatch,
        updateContentTheme,
        submitContentBrief,
        reviewContentBrief,
        submitFinalContent,
        saveProductionAttendance,
        submitDraftForReview,
        reviewContentDraft,
        submitContentInsight,
        saveBmEvaluation,
        completeContentProject,
        addActivityRecord,
        updateCurrentProfile,
        updateCurrentPassword,
        resetDemoData,
      }}
    >
      {children}
    </GenbiContext.Provider>
  );
}

export function useGenbi() {
  const ctx = useContext(GenbiContext);
  if (!ctx) throw new Error("useGenbi must be used inside GenbiProvider");
  return ctx;
}
