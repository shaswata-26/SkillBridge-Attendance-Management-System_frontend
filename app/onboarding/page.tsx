"use client";

import { useEffect, useState } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Input, Label, Select } from "@/components/Input";
import { apiFetch, roleToDashboard } from "@/lib/api";
import type { AppUser, Role } from "@/lib/types";

const roles: Array<{ value: Role; label: string }> = [
  { value: "STUDENT", label: "Student" },
  { value: "TRAINER", label: "Trainer" },
  { value: "INSTITUTION", label: "Institution" },
  { value: "PROGRAMME_MANAGER", label: "Programme Manager" },
  { value: "MONITORING_OFFICER", label: "Monitoring Officer" },
];

const demoRoleByEmail: Record<string, Role> = {
  "student@test.com": "STUDENT",
  "trainer@test.com": "TRAINER",
  "institution@test.com": "INSTITUTION",
  "pm@test.com": "PROGRAMME_MANAGER",
  "monitor@test.com": "MONITORING_OFFICER",
};

export default function OnboardingPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const { user } = useUser();
  const [name, setName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress ?? "");
  const [role, setRole] = useState<Role>("STUDENT");
  const [institutionName, setInstitutionName] = useState("SkillBridge Demo Institution");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const primaryEmail = user?.primaryEmailAddress?.emailAddress;
    if (!primaryEmail) return;

    setName((currentName) => currentName || user.fullName || "");
    setEmail(primaryEmail);

    const demoRole = demoRoleByEmail[primaryEmail.toLowerCase()];
    if (demoRole) {
      setRole(demoRole);
    }
  }, [user?.fullName, user?.primaryEmailAddress?.emailAddress]);

  async function submit() {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const appUser = await apiFetch<AppUser>(token, "/auth/sync", {
        method: "POST",
        body: JSON.stringify({ name, email, role, institutionName }),
      });
      router.push(roleToDashboard(appUser.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setLoading(false);
    }
  }

  const showInstitution = ["STUDENT", "TRAINER", "INSTITUTION"].includes(role);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-xl">
        <p className="text-sm font-semibold text-brand-700">Complete profile</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Choose your SkillBridge role</h1>
        <p className="mt-2 text-sm text-slate-600">This creates your app user profile used for server-side authorization.</p>

        <div className="mt-6 space-y-4">
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <Label>Role</Label>
            <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {roles.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </Select>
          </div>
          {showInstitution && (
            <div>
              <Label>Institution Name</Label>
              <Input value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} placeholder="Institution name" />
            </div>
          )}
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <Button onClick={submit} disabled={loading} className="w-full">
            {loading ? "Saving..." : "Save and continue"}
          </Button>
        </div>
      </Card>
    </main>
  );
}
