"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DashboardShell } from "@/components/DashboardShell";
import { Input, Label } from "@/components/Input";
import { apiFetch } from "@/lib/api";

export default function JoinBatchPage() {
  const { getToken } = useAuth();
  const [batchId, setBatchId] = useState("");
  const [tokenValue, setTokenValue] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setBatchId(params.get("batchId") ?? "");
    setTokenValue(params.get("token") ?? "");
  }, []);

  async function join() {
    try {
      setLoading(true);
      setMessage("");
      setError("");
      const token = await getToken();
      await apiFetch(token, `/batches/${batchId}/join`, {
        method: "POST",
        body: JSON.stringify({ token: tokenValue }),
      });
      setMessage("Batch joined successfully. You can now view sessions in your dashboard.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join batch");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell title="Join Batch" role="STUDENT">
      <Card className="max-w-xl">
        <div className="space-y-4">
          <div>
            <Label>Batch ID</Label>
            <Input value={batchId} onChange={(e) => setBatchId(e.target.value)} placeholder="Paste batch id" />
          </div>
          <div>
            <Label>Invite Token</Label>
            <Input value={tokenValue} onChange={(e) => setTokenValue(e.target.value)} placeholder="Paste invite token" />
          </div>
          {message && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <Button onClick={join} disabled={loading || !batchId || !tokenValue}>{loading ? "Joining..." : "Join batch"}</Button>
        </div>
      </Card>
    </DashboardShell>
  );
}
