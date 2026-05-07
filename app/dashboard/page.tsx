"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { apiFetch, roleToDashboard } from "@/lib/api";
import type { AppUser } from "@/lib/types";
import { LoadingState } from "@/components/State";

export default function DashboardRedirectPage() {
  const { getToken, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    async function load() {
      if (!isLoaded) return;
      const token = await getToken();
      const user = await apiFetch<AppUser | null>(token, "/auth/me");
      if (!user) {
        router.replace("/onboarding");
        return;
      }
      router.replace(roleToDashboard(user.role));
    }
    load().catch(() => router.replace("/onboarding"));
  }, [getToken, isLoaded, router]);

  return <main className="p-8"><LoadingState text="Routing you to the correct dashboard..." /></main>;
}
