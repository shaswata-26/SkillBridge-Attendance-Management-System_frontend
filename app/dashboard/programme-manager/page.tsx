"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, StatCard } from "@/components/Card";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/State";
import { apiFetch } from "@/lib/api";

type Institution = { id: string; name: string; _count?: { batches: number; users: number } };
type ProgrammeSummary = { totalInstitutions: number; batches: number; students: number; sessions: number; marks: number; attendanceRate: number; institutions: Array<{ institutionId: string; institutionName: string; totalBatches: number; attendanceRate: number; students: number; sessions: number }> };

export default function ProgrammeManagerDashboard() {
  const { getToken } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [summary, setSummary] = useState<ProgrammeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const token = await getToken();
      const [institutionData, summaryData] = await Promise.all([
        apiFetch<Institution[]>(token, "/institutions"),
        apiFetch<ProgrammeSummary>(token, "/programme/summary"),
      ]);
      setInstitutions(institutionData);
      setSummary(summaryData);
    }
    load().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Programme Manager Overview" role="PROGRAMME_MANAGER">
      {error && <ErrorState text={error} />}
      {loading ? <LoadingState /> : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard label="Institutions" value={summary?.totalInstitutions ?? institutions.length} />
            <StatCard label="Batches" value={summary?.batches} />
            <StatCard label="Sessions" value={summary?.sessions} />
            <StatCard label="Attendance rate" value={`${summary?.attendanceRate ?? 0}%`} />
          </div>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Institution-wise summary</h2>
            {!summary?.institutions?.length ? <EmptyState text="No institutions found yet." /> : (
              <div className="grid gap-4">
                {summary.institutions.map((institution) => <Card key={institution.institutionId}><div className="flex flex-col justify-between gap-2 md:flex-row"><div><h3 className="font-bold">{institution.institutionName}</h3><p className="text-sm text-slate-500">Batches: {institution.totalBatches} | Students: {institution.students} | Sessions: {institution.sessions}</p></div><p className="text-2xl font-bold text-brand-700">{institution.attendanceRate}%</p></div></Card>)}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
