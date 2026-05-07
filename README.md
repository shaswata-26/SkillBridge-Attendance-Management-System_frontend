# SkillBridge Frontend

Next.js frontend for the SkillBridge attendance management MVP. The app provides Clerk sign-in/sign-up, onboarding, role-based dashboard routing, and UI workflows for students, trainers, institutions, programme managers, and monitoring officers.

## Live URL

```text
https://skill-bridge-attendance-management-system-frontend-iq90euq70.vercel.app/
```

## Demo Accounts

Create these accounts in Clerk with email/password login enabled, then sign in from `/sign-in`.

All demo accounts use:

```text
SkillBridge@123
```

| Role | Email |
|---|---|
| Student | `student@test.com` |
| Trainer | `trainer@test.com` |
| Institution | `institution@test.com` |
| Programme Manager | `pm@test.com` |
| Monitoring Officer | `monitor@test.com` |

If a demo account opens onboarding, keep the preselected role and save once to create the app profile.

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Clerk authentication via `@clerk/nextjs`
- Lucide React icons
- Shared API helper for backend requests

## Project Structure

```text
frontend/
  app/
    layout.tsx                         Root layout and ClerkProvider
    page.tsx                           Public landing page
    globals.css                        Tailwind/global styles
    middleware.ts                      Route protection with Clerk
    onboarding/page.tsx                App profile and role sync
    join-batch/page.tsx                Student invite-token join flow
    dashboard/page.tsx                 Role-based redirect
    dashboard/student/page.tsx         Student dashboard
    dashboard/trainer/page.tsx         Trainer dashboard
    dashboard/institution/page.tsx     Institution dashboard
    dashboard/programme-manager/page.tsx
    dashboard/monitoring-officer/page.tsx
    sign-in/[[...sign-in]]/page.tsx    Clerk sign-in page
    sign-up/[[...sign-up]]/page.tsx    Clerk sign-up page
  components/
    Button.tsx
    Card.tsx
    DashboardShell.tsx
    Input.tsx
    State.tsx
  lib/
    api.ts                             API request helper and role utilities
    types.ts                           Shared frontend types
  next.config.ts
  tailwind.config.ts
  tsconfig.json
```

## Environment Variables

Create `frontend/.env.local` for local development, or use `frontend/.env` if that is your existing workflow.

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_xxxxxxxxx"
CLERK_SECRET_KEY="sk_test_xxxxxxxxx"
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Required:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk publishable key used by the browser.
- `CLERK_SECRET_KEY`: Clerk secret key used by Clerk's Next.js server utilities.
- `NEXT_PUBLIC_API_URL`: Backend API base URL. Local default is `http://localhost:5000/api`.
- `NEXT_PUBLIC_APP_URL`: Frontend base URL used when generating invite links.

Only variables prefixed with `NEXT_PUBLIC_` are exposed to browser code.

## Local Setup

Install dependencies:

```bash
npm install
```

Start the frontend dev server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

For the full app flow, run the backend separately at:

```text
http://localhost:5000
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Creates an optimized production build. |
| `npm run start` | Serves the production build locally. |
| `npm run lint` | Runs `next lint`; currently prompts for ESLint setup in this project. |

## Authentication Flow

The app uses Clerk for authentication and the backend for application authorization.

1. Public users can visit `/`, `/sign-in`, and `/sign-up`.
2. `middleware.ts` protects all other routes with Clerk.
3. After sign-up, users are sent to `/onboarding`.
4. Onboarding posts profile data to `POST /api/auth/sync`.
5. The backend creates or updates the app user record with a SkillBridge role.
6. `/dashboard` fetches `/api/auth/me` and redirects the user to the correct role dashboard.

Role-to-dashboard mapping lives in `lib/api.ts`:

| Role | Dashboard |
|---|---|
| `STUDENT` | `/dashboard/student` |
| `TRAINER` | `/dashboard/trainer` |
| `INSTITUTION` | `/dashboard/institution` |
| `PROGRAMME_MANAGER` | `/dashboard/programme-manager` |
| `MONITORING_OFFICER` | `/dashboard/monitoring-officer` |

## Route Overview

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page with sign-in/sign-up or dashboard link. |
| `/sign-in` | Public | Clerk sign-in page. |
| `/sign-up` | Public | Clerk sign-up page. |
| `/onboarding` | Signed in | Creates app profile and selected role. |
| `/dashboard` | Signed in | Redirects to role-specific dashboard. |
| `/dashboard/student` | Signed in student | Joined batches, active sessions, attendance marking. |
| `/dashboard/trainer` | Signed in trainer | Batch creation, invite links, session creation, attendance counts. |
| `/dashboard/institution` | Signed in institution | Institution batches, trainers, and batch summaries. |
| `/dashboard/programme-manager` | Signed in programme manager | Institution list and programme summaries. |
| `/dashboard/monitoring-officer` | Signed in monitoring officer | Read-only programme-wide summary. |
| `/join-batch` | Signed in student | Join a batch using invite token and batch ID. |

The frontend hides or shows workflows by route, but the backend remains the source of truth for authorization.

## API Helper

All backend calls go through `apiFetch` in `lib/api.ts`.

```ts
await apiFetch<T>(token, "/path", {
  method: "POST",
  body: JSON.stringify(payload),
});
```

Behavior:

- Prefixes requests with `NEXT_PUBLIC_API_URL`.
- Adds `Content-Type: application/json`.
- Adds `Authorization: Bearer <token>` when a Clerk token is provided.
- Uses `cache: "no-store"` so dashboards fetch fresh data.
- Throws an `Error` using the backend response message when a request fails.

Example:

```ts
const token = await getToken();
const batches = await apiFetch<Batch[]>(token, "/batches/my");
```

## Dashboard Behavior

### Student

- Loads active sessions from `/sessions/student-active`.
- Loads joined batches from `/batches/student`.
- Can open `/join-batch` to submit a batch ID and invite token.
- Can mark attendance as `PRESENT` or `LATE` for unmarked active sessions.

### Trainer

- Loads owned batches from `/batches/my`.
- Loads owned sessions from `/sessions/my`.
- Can create batches.
- Can generate batch invite links.
- Can create sessions for assigned batches.
- Displays attendance record counts per session.

### Institution

- Loads institution batches from `/batches/my`.
- Loads institution trainers from `/institutions/my/trainers`.
- Loads batch summaries from `/batches/:id/summary`.
- Displays batch, trainer, and attendance summary cards.

### Programme Manager

- Loads institutions from `/institutions`.
- Loads programme summary from `/programme/summary`.
- Displays institution-wise programme metrics.

### Monitoring Officer

- Loads programme summary from `/programme/summary`.
- Provides read-only visibility.
- Does not expose create, edit, or delete actions.

## Shared Components

| Component | Purpose |
|---|---|
| `DashboardShell` | Authenticated dashboard frame with header, role badge, and Clerk user button. |
| `Button` | Shared button styles and variants. |
| `Card` / `StatCard` | Reusable content and metric cards. |
| `Input`, `Select`, `Label` | Form controls. |
| `LoadingState`, `EmptyState`, `ErrorState` | Consistent async state displays. |

## Styling

The UI uses Tailwind CSS.

Important files:

- `app/globals.css`: Tailwind imports and global element defaults.
- `tailwind.config.ts`: Content paths and brand color extension.
- Component files: Local utility classes for layout and presentation.

## Backend Dependency

The frontend expects the backend API to be available at:

```text
NEXT_PUBLIC_API_URL
```

For local development, the expected backend URL is:

```text
http://localhost:5000/api
```

Most dashboard requests require a Clerk session token. If the backend is offline or `NEXT_PUBLIC_API_URL` is wrong, dashboards will show error states or redirect to onboarding.

## Clerk Setup

In the Clerk dashboard, configure:

- Sign-in URL: `/sign-in`
- Sign-up URL: `/sign-up`
- After sign-in URL: `/dashboard`
- After sign-up URL: `/onboarding`
- Allowed origins: your local and production frontend domains

Local development origin:

```text
http://localhost:3000
```

## Deployment Notes

Recommended Vercel settings:

- Root Directory: `frontend`
- Build Command: `npm run build`
- Output: Next.js default

Production environment variables:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
NEXT_PUBLIC_API_URL=https://your-backend-domain/api
NEXT_PUBLIC_APP_URL=https://your-frontend-domain
```

Make sure the backend `FRONTEND_URL` matches the deployed frontend domain so CORS allows browser requests.

## Troubleshooting

### Dashboard redirects to onboarding

Possible causes:

- The user has not completed onboarding.
- `/api/auth/me` returned `null`.
- The backend is offline or unreachable.
- Clerk token retrieval failed.

### API requests fail with CORS errors

Check:

- Backend `FRONTEND_URL` matches the frontend origin.
- Frontend `NEXT_PUBLIC_API_URL` points to the backend `/api` base URL.
- The backend server is running.

### Invite link points to the wrong domain

Invite links use `NEXT_PUBLIC_APP_URL`, falling back to `window.location.origin` in the browser.

Set:

```env
NEXT_PUBLIC_APP_URL=https://your-frontend-domain
```

### `npm run lint` prompts for setup

The current script uses `next lint`, which prompts because ESLint config has not been finalized for this project. The production build still performs type checks with `next build`.

### Next.js workspace root warning

If Next.js detects a parent `package-lock.json`, it may warn that it inferred the wrong workspace root. This can be fixed by removing the stray parent lockfile or setting `outputFileTracingRoot` in `next.config.ts`.

## MVP Limitations

- Role selection is exposed during onboarding for MVP testing.
- Advanced approval workflows are not implemented.
- Dashboards are intentionally card-based and simple.
- No offline cache or background revalidation is included.
- No end-to-end test suite is currently configured.
