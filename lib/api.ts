import type { ApiResponse } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export async function apiFetch<T>(token: string | null, path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message ?? "Request failed");
  }

  return (payload as ApiResponse<T>).data;
}

export function roleToDashboard(role: string) {
  const map: Record<string, string> = {
    STUDENT: "/dashboard/student",
    TRAINER: "/dashboard/trainer",
    INSTITUTION: "/dashboard/institution",
    PROGRAMME_MANAGER: "/dashboard/programme-manager",
    MONITORING_OFFICER: "/dashboard/monitoring-officer",
  };

  return map[role] ?? "/onboarding";
}

export function formatRole(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
