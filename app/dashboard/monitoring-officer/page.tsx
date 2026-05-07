"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, StatCard } from "@/components/Card";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/State";
import { apiFetch } from "@/lib/api";

type ProgrammeSummary = { totalInstitutions: number; batches: number; students: number; sessions: number; marks: number; attendanceRate: number; institutions: Array<{ institutionId: string; institutionName: string; totalBatches: number; attendanceRate: number }> };

export default function MonitoringOfficerDashboard() {
  const { getToken } = useAuth();
  const [summary, setSummary] = useState<ProgrammeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const token = await getToken();
      const summaryData = await apiFetch<ProgrammeSummary>(token, "/programme/summary");
      setSummary(summaryData);
    }
    load().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Monitoring Officer Read-only Dashboard" role="MONITORING_OFFICER">
      {error && <ErrorState text={error} />}
      {loading ? <LoadingState /> : (
        <div className="space-y-6">
          <Card className="border-green-200 bg-green-50">
            <p className="font-semibold text-green-800">Read-only access enabled</p>
            <p className="mt-1 text-sm text-green-700">This dashboard intentionally has no create, edit, or delete actions.</p>
          </Card>

          <div className="grid gap-4 md:grid-cols-4">
            <StatCard label="Institutions" value={summary?.totalInstitutions} />
            <StatCard label="Batches" value={summary?.batches} />
            <StatCard label="Attendance marks" value={summary?.marks} />
            <StatCard label="Attendance rate" value={`${summary?.attendanceRate ?? 0}%`} />
          </div>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Programme-wide institution rates</h2>
            {!summary?.institutions?.length ? <EmptyState text="No programme data available yet." /> : (
              <div className="grid gap-4">
                {summary.institutions.map((institution) => <Card key={institution.institutionId}><div className="flex justify-between"><div><h3 className="font-bold">{institution.institutionName}</h3><p className="text-sm text-slate-500">Batches: {institution.totalBatches}</p></div><p className="text-2xl font-bold text-brand-700">{institution.attendanceRate}%</p></div></Card>)}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
