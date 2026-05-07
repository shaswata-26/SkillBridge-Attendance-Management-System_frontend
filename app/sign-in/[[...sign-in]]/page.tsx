import { SignIn } from "@clerk/nextjs";

const demoAccounts = [
  { role: "Student", email: "student@test.com" },
  { role: "Trainer", email: "trainer@test.com" },
  { role: "Institution", email: "institution@test.com" },
  { role: "Programme Manager", email: "pm@test.com" },
  { role: "Monitoring Officer", email: "monitor@test.com" },
];

export default function SignInPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,440px)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-brand-700">Demo access</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Sign in by role</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use these Clerk demo accounts to review each dashboard and workflow. All accounts use the same password.
          </p>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Password</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-950">SkillBridge@123</p>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {demoAccounts.map((account) => (
                  <tr key={account.email}>
                    <td className="px-4 py-3 font-medium text-slate-800">{account.role}</td>
                    <td className="break-all px-4 py-3 font-mono text-xs text-slate-600">{account.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            If an account lands on onboarding, keep the preselected role and save once to create the app profile.
          </p>
        </section>

        <section className="flex justify-center">
          <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/dashboard" />
        </section>
      </div>
    </main>
  );
}
