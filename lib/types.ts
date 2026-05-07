export type Role = "STUDENT" | "TRAINER" | "INSTITUTION" | "PROGRAMME_MANAGER" | "MONITORING_OFFICER";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type AppUser = {
  id: string;
  clerkUserId: string;
  name: string;
  email: string;
  role: Role;
  institutionId?: string | null;
  institution?: { id: string; name: string } | null;
};

export type Batch = {
  id: string;
  name: string;
  institutionId: string;
  createdAt: string;
  institution?: { id: string; name: string };
  students?: unknown[];
  trainers?: unknown[];
  sessions?: unknown[];
};

export type Session = {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  batchId: string;
  trainerId: string;
  batch?: Batch;
  attendance?: Array<{ id: string; status: "PRESENT" | "ABSENT" | "LATE"; studentId: string }>;
};

export type Summary = {
  totalInstitutions?: number;
  totalBatches?: number;
  batches?: number;
  students?: number;
  sessions?: number;
  marks?: number;
  present?: number;
  late?: number;
  absent?: number;
  attendanceRate?: number;
  institutions?: unknown[];
};
