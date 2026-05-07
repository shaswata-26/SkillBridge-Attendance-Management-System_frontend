"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, StatCard } from "@/components/Card";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/State";
import { apiFetch } from "@/lib/api";
import type { Batch } from "@/lib/types";

type Trainer = { id: string; name: string; email: string };
type BatchSummary = { batchId: string; batchName: string; totalStudents: number; totalSessions: number; attendanceRate: number; present: number; late: number; absent: number };

export default function InstitutionDashboard() {
  const { getToken } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [summaries, setSummaries] = useState<BatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const token = await getToken();
      const [batchData, trainerData] = await Promise.all([
        apiFetch<Batch[]>(token, "/batches/my"),
        apiFetch<Trainer[]>(token, "/institutions/my/trainers"),
      ]);
      setBatches(batchData);
      setTrainers(trainerData);
      const summaryData = await Promise.all(batchData.map((batch) => apiFetch<BatchSummary>(token, `/batches/${batch.id}/summary`).catch(() => null)));
      setSummaries(summaryData.filter(Boolean) as BatchSummary[]);
    }

    load().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const avg = summaries.length ? Math.round(summaries.reduce((sum, item) => sum + item.attendanceRate, 0) / summaries.length) : 0;

  return (
    <DashboardShell title="Institution Overview" role="INSTITUTION">
      {error && <ErrorState text={error} />}
      {loading ? <LoadingState /> : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Batches" value={batches.length} />
            <StatCard label="Trainers" value={trainers.length} />
            <StatCard label="Average attendance" value={`${avg}%`} />
          </div>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Batches</h2>
            {batches.length === 0 ? <EmptyState text="No batches found for your institution." /> : (
              <div className="grid gap-4 md:grid-cols-2">
                {batches.map((batch) => <Card key={batch.id}><h3 className="font-bold">{batch.name}</h3><p className="text-sm text-slate-500">Students: {batch.students?.length ?? 0}</p><p className="text-sm text-slate-500">Sessions: {batch.sessions?.length ?? 0}</p></Card>)}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Trainers</h2>
            {trainers.length === 0 ? <EmptyState text="No trainers onboarded yet." /> : (
              <div className="grid gap-4 md:grid-cols-2">
                {trainers.map((trainer) => <Card key={trainer.id}><h3 className="font-bold">{trainer.name}</h3><p className="text-sm text-slate-500">{trainer.email}</p></Card>)}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Batch summaries</h2>
            {summaries.length === 0 ? <EmptyState text="No attendance summaries yet." /> : (
              <div className="grid gap-4">
                {summaries.map((summary) => <Card key={summary.batchId}><div className="flex flex-col justify-between gap-2 md:flex-row"><div><h3 className="font-bold">{summary.batchName}</h3><p className="text-sm text-slate-500">Students: {summary.totalStudents} | Sessions: {summary.totalSessions}</p></div><p className="text-2xl font-bold text-brand-700">{summary.attendanceRate}%</p></div></Card>)}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
