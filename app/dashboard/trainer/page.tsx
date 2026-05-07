"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/Button";
import { Card, StatCard } from "@/components/Card";
import { DashboardShell } from "@/components/DashboardShell";
import { Input, Label, Select } from "@/components/Input";
import { EmptyState, ErrorState, LoadingState } from "@/components/State";
import { apiFetch } from "@/lib/api";
import type { Batch, Session } from "@/lib/types";

export default function TrainerDashboard() {
  const { getToken } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [batchName, setBatchName] = useState("");
  const [sessionForm, setSessionForm] = useState({ title: "", batchId: "", startTime: "", endTime: "" });
  const [invite, setInvite] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const token = await getToken();
    const [batchData, sessionData] = await Promise.all([
      apiFetch<Batch[]>(token, "/batches/my"),
      apiFetch<Session[]>(token, "/sessions/my"),
    ]);
    setBatches(batchData);
    setSessions(sessionData);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  async function createBatch() {
    try {
      const token = await getToken();
      await apiFetch(token, "/batches", { method: "POST", body: JSON.stringify({ name: batchName }) });
      setBatchName("");
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create batch");
    }
  }

  async function generateInvite(batchId: string) {
    try {
      const token = await getToken();
      const data = await apiFetch<{ invitePath: string; token: string }>(token, `/batches/${batchId}/invite`, { method: "POST", body: JSON.stringify({}) });
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
      setInvite(`${baseUrl}${data.invitePath}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create invite");
    }
  }

  async function createSession() {
    try {
      const token = await getToken();
      const start = new Date(sessionForm.startTime);
      const end = new Date(sessionForm.endTime);
      await apiFetch(token, "/sessions", {
        method: "POST",
        body: JSON.stringify({
          title: sessionForm.title,
          batchId: sessionForm.batchId,
          date: start.toISOString(),
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        }),
      });
      setSessionForm({ title: "", batchId: "", startTime: "", endTime: "" });
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create session");
    }
  }

  return (
    <DashboardShell title="Trainer Workspace" role="TRAINER">
      {error && <ErrorState text={error} />}
      {loading ? <LoadingState /> : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="My batches" value={batches.length} />
            <StatCard label="My sessions" value={sessions.length} />
            <StatCard label="Attendance records" value={sessions.reduce((sum, s) => sum + (s.attendance?.length ?? 0), 0)} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="text-xl font-bold text-slate-950">Create batch</h2>
              <div className="mt-4 flex gap-2">
                <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} placeholder="Batch name" />
                <Button onClick={createBatch} disabled={!batchName}>Create</Button>
              </div>
            </Card>

            <Card>
              <h2 className="text-xl font-bold text-slate-950">Create session</h2>
              <div className="mt-4 space-y-3">
                <div><Label>Title</Label><Input value={sessionForm.title} onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} placeholder="Session title" /></div>
                <div><Label>Batch</Label><Select value={sessionForm.batchId} onChange={(e) => setSessionForm({ ...sessionForm, batchId: e.target.value })}><option value="">Select batch</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></div>
                <div><Label>Start time</Label><Input type="datetime-local" value={sessionForm.startTime} onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })} /></div>
                <div><Label>End time</Label><Input type="datetime-local" value={sessionForm.endTime} onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })} /></div>
                <Button onClick={createSession} disabled={!sessionForm.title || !sessionForm.batchId || !sessionForm.startTime || !sessionForm.endTime}>Create session</Button>
              </div>
            </Card>
          </div>

          {invite && <Card><p className="text-sm font-medium text-slate-700">Invite link</p><p className="mt-2 break-all rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{invite}</p></Card>}

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Batches</h2>
            {batches.length === 0 ? <EmptyState text="No batches created yet." /> : (
              <div className="grid gap-4 md:grid-cols-2">
                {batches.map((batch) => <Card key={batch.id}><h3 className="font-bold">{batch.name}</h3><p className="mt-1 text-sm text-slate-500">Students: {batch.students?.length ?? 0}</p><Button className="mt-4" variant="secondary" onClick={() => generateInvite(batch.id)}>Generate invite</Button></Card>)}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-950">Sessions and attendance</h2>
            {sessions.length === 0 ? <EmptyState text="No sessions created yet." /> : (
              <div className="grid gap-4">
                {sessions.map((session) => <Card key={session.id}><h3 className="font-bold">{session.title}</h3><p className="text-sm text-slate-500">Batch: {session.batch?.name}</p><p className="text-sm text-slate-500">{new Date(session.startTime).toLocaleString()}</p><p className="mt-2 text-sm font-semibold">Marked: {session.attendance?.length ?? 0}</p></Card>)}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
