"use client";

import { SignedIn, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { formatRole } from "@/lib/api";

export function DashboardShell({
  title,
  role,
  children,
}: {
  title: string;
  role: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/dashboard" className="text-lg font-bold text-brand-700">
            SkillBridge
          </Link>
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">{formatRole(role)}</span>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-brand-700">Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">{title}</h1>
        </div>
        {children}
      </main>
    </div>
  );
}
