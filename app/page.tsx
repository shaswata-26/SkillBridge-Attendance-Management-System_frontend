import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { ArrowRight, ShieldCheck, Users, BarChart3 } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-slate-100">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-12">
        <div className="max-w-3xl">
          <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm">
            Full Stack Intern Assignment MVP
          </span>
          <h1 className="mt-6 text-5xl font-bold tracking-tight text-slate-950 md:text-6xl">
            SkillBridge Attendance Management System
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            A role-based attendance platform for students, trainers, institutions, programme managers, and monitoring officers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SignedOut>
              <Link href="/sign-up" className="inline-flex items-center rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">
                Create account <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link href="/sign-in" className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50">
                Sign in
              </Link>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard" className="inline-flex items-center rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">
                Go to dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </SignedIn>
          </div>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          <Feature icon={<Users />} title="Five roles" text="Separate dashboards for each user type." />
          <Feature icon={<ShieldCheck />} title="Server-side access" text="Backend checks role on every protected route." />
          <Feature icon={<BarChart3 />} title="Real summaries" text="Attendance data comes from PostgreSQL APIs." />
        </div>
      </section>
    </main>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-700">{icon}</div>
      <h2 className="font-bold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{text}</p>
    </div>
  );
}
