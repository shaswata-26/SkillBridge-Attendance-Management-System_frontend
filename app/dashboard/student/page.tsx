"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/Button";
import { Card, StatCard } from "@/components/Card";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/State";
import { apiFetch } from "@/lib/api";
import type { Batch, Session } from "@/lib/types";

export default function StudentDashboard() {
  const { getToken } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    const token = await getToken();
    const [sessionData, batchData] = await Promise.all([
      apiFetch<Session[]>(token, "/sessions/student-active"),
      apiFetch<Batch[]>(token, "/batches/student"),
    ]);
    setSessions(sessionData);
    setBatches(batchData);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  async function mark(sessionId: string, status: "PRESENT" | "ABSENT" | "LATE") {
    try {
      const token = await getToken();
      await apiFetch(token, "/attendance/mark", {
        method: "POST",
        body: JSON.stringify({ sessionId, status }),
      });
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to mark attendance");
    }
  }

  return (
    <DashboardShell title="Student Attendance" role="STUDENT">
      {error && <ErrorState text={error} />}
      {loading ? <LoadingState /> : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Joined batches" value={batches.length} />
            <StatCard label="Active sessions" value={sessions.length} />
            <Card>
              <p className="text-sm text-slate-500">Batch onboarding</p>
              <Link href="/join-batch" className="mt-3 inline-flex rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Join batch</Link>
            </Card>
          </div>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Active sessions</h2>
            {sessions.length === 0 ? <EmptyState text="No active sessions found. Join a batch or ask your trainer to create a session." /> : (
              <div className="grid gap-4">
                {sessions.map((session) => {
                  const marked = session.attendance?.[0];
                  return (
                    <Card key={session.id}>
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div>
                          <h3 className="font-bold text-slate-950">{session.title}</h3>
                          <p className="mt-1 text-sm text-slate-500">Batch: {session.batch?.name}</p>
                          <p className="text-sm text-slate-500">{new Date(session.startTime).toLocaleString()} - {new Date(session.endTime).toLocaleTimeString()}</p>
                          {marked && <p className="mt-2 text-sm font-semibold text-green-700">Marked: {marked.status}</p>}
                        </div>
                        {!marked && (
                          <div className="flex flex-wrap gap-2">
                            <Button onClick={() => mark(session.id, "PRESENT")}>Present</Button>
                            <Button variant="secondary" onClick={() => mark(session.id, "LATE")}>Late</Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
