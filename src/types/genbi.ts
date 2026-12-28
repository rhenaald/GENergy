export type Role = "super_user" | "admin" | "anggota";

export type EventCategory = "bidang" | "genbi" | "bi";

export type ContentStatus =
  | "draft_brief"
  | "review_brief"
  | "revision"
  | "brief_acc"
  | "content_submitted"
  | "completed";

export interface Division {
  id: string;
  name: string;
  code: string;
}

export interface User {
  id: string;
  nim: string;
  fullName: string;
  email: string;
  role: Role;
  divisionId: string;
  avatarInitials: string;
  points: number;
  prodi: string;
}

export interface GenbiEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  divisionId?: string;
  eventDate: string;
  location: string;
  attendanceOpen: boolean;
  pointsReward: number;
  createdBy: string;
}

export interface Attendance {
  id: string;
  eventId: string;
  userId: string;
  status: "hadir" | "izin" | "sakit";
  verificationStatus: "pending" | "approved" | "rejected";
  notes: string;
  proofFileName: string;
  submittedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  divisionId?: string;
  deadline: string;
  maxPoints: number;
  createdBy: string;
  submissionType: "link" | "file" | "text";
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  fileName?: string;
  status: "submitted" | "graded";
  score?: number;
  feedback?: string;
  submittedAt: string;
}

export interface ContentBrief {
  summary: string;
  targetPlatform: string;
  refLink?: string;
  fileName?: string;
  submittedAt: string;
  submittedBy: string;
}

export interface ContentSubmission {
  contentLink: string;
  caption: string;
  fileName?: string;
  submittedAt: string;
  submittedBy: string;
}

export interface ContentProject {
  id: string;
  teamName: string;
  theme: string;
  description: string;
  divisionId?: string;
  memberIds: string[];
  briefDeadline?: string;
  contentDeadline?: string;
  status: ContentStatus;
  brief?: ContentBrief;
  adminFeedback?: string;
  submission?: ContentSubmission;
  pointsReward: number;
  createdBy: string;
}

export interface ActivityRecord {
  id: string;
  userId: string;
  type: "kesibukan" | "prestasi";
  title: string;
  categoryOrLevel: string;
  organizer?: string;
  periodOrYear: string;
  fileName?: string;
  proofImageUrl?: string;
  verified: boolean;
}

export interface GenbiState {
  currentUserId: string;
  divisions: Division[];
  users: User[];
  events: GenbiEvent[];
  attendances: Attendance[];
  tasks: Task[];
  taskSubmissions: TaskSubmission[];
  contentProjects: ContentProject[];
  activities: ActivityRecord[];
}
