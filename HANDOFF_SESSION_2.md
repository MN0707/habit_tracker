# Session 2 Handoff — Sign Up / Sign In

---

## 1. User Story

**Name:** Sign Up / Sign In

**Description:**
Redesign the existing sign-in/sign-up page to match a clean, mobile-first habit tracker aesthetic. Add proper form validation, error handling, and post-auth redirects. Ensure the dashboard filters habits by the authenticated user.

**Acceptance Criteria:**
- [x] `/signin` page has a polished mobile-first design with a tab toggle between Sign In and Sign Up
- [x] Sign Up form collects name, email, and password with client-side validation (required fields, email format, minimum password length)
- [x] Sign In form collects email and password with client-side validation
- [x] Inline error messages display for: wrong password, email already taken, invalid email, empty fields
- [x] Successful sign-up automatically signs the user in and redirects to `/dashboard`
- [x] Successful sign-in redirects to `/dashboard`
- [x] Sign-out redirects to `/`
- [x] `/dashboard` API call filters habits by `session.user.id` — users only see their own habits
- [x] Rename the API route from `/api/ideas` to `/api/habits`
- [x] Unauthenticated users visiting `/dashboard` are redirected to `/signin`
- [x] The whole flow works on a narrow mobile viewport (375px)

---

## 2. What Was Built

### Sign-in / Sign-up page (`/signin`)
The page was completely redesigned. It no longer uses the Navbar; instead it is a full-screen centered layout with:
- App branding (◈ Habit Tracker logo + tagline) at the top
- A card with a **tab toggle** (Sign In | Sign Up) — the active tab is underlined in accent green
- Per-field validation that highlights the field border in red and shows an inline error message beneath
- A global form error banner for server-returned errors (wrong password, email taken, etc.)
- A "← Back to home" link at the bottom

Validation rules enforced client-side:
- **Name** (sign-up only): required
- **Email**: required + regex format check
- **Password**: required + minimum 8 characters

Server errors are mapped to user-friendly messages:
- "exist" / "taken" / "already" in the error message → "An account with this email already exists" (shown on email field)
- "invalid" / "credentials" / "password" / "not found" / "incorrect" → "Incorrect email or password" (shown as form-level banner)
- Anything else: raw server message as fallback

### `/api/habits` route
New route at `src/app/api/habits/route.ts` replacing the old `/api/ideas`. It:
1. Calls `auth.api.getSession({ headers: req.headers })` to read the Better Auth session from the request cookie
2. Returns HTTP 401 if no session
3. Queries `prisma.habit.findMany({ where: { userId: session.user.id } })` so each user only ever sees their own habits

### Dashboard
- Updated to fetch from `/api/habits` instead of `/api/ideas`
- The habits fetch effect now has `session` as a dependency — it only runs once the session is confirmed, preventing spurious 401s during the auth-pending phase
- Stale placeholder text updated to reference Session 3

### Navbar sign-out
- Added `useRouter` import
- Sign-out button now calls `await signOut()` then `router.push("/")` so the user lands on the home page after signing out

### Removed
- `src/app/api/ideas/route.ts` and its directory have been deleted

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| No Navbar on `/signin` | Full-screen layout instead | Auth pages feel cleaner without the top nav; the "← Back to home" link covers the escape hatch |
| Tab toggle, not separate routes | Single `page.tsx` with `tab` state | Avoids a second route; tab state resets cleanly when the user navigates away |
| Per-field errors, not only global | `FieldErrors` object keyed by field name | Better UX than a single banner; the user sees exactly which field is invalid |
| `noValidate` on the form | Let JS handle validation | Prevents native browser popups that look inconsistent with the custom error UI |
| Fetch guarded by `session` dependency | `useEffect(() => {...}, [session])` | The dashboard fetch only fires after Better Auth resolves the session, preventing a guaranteed 401 on first render for authenticated users |
| Server-side session via `auth.api.getSession` | Better Auth built-in | No separate middleware needed; the session cookie is forwarded automatically with same-origin `fetch` calls |

---

## 4. Database Migrations

No schema changes in Session 2. The `Habit` model and Better Auth tables are unchanged.

```prisma
model Habit {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("habit")
}
```

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `src/app/signin/page.tsx` | Full redesign — mobile-first card, tab toggle, per-field validation, error mapping |
| `src/app/api/habits/route.ts` | **New** — replaces `/api/ideas`; filters habits by authenticated user |
| `src/app/api/ideas/route.ts` | **Deleted** — renamed to `/api/habits` |
| `src/app/dashboard/page.tsx` | Fetch updated to `/api/habits`; habits effect gated on `session`; placeholder text updated |
| `src/components/Navbar.tsx` | Sign-out now calls `router.push("/")` after `signOut()` |

**Unchanged but important:**
| File | Purpose |
|------|---------|
| `src/lib/auth.ts` | Better Auth server config (email/password, Prisma adapter) |
| `src/lib/auth-client.ts` | `useSession`, `signIn`, `signUp`, `signOut` client hooks |
| `src/lib/prisma.ts` | Singleton Prisma client |
| `src/app/api/auth/[...all]/route.ts` | Better Auth catch-all route |
| `prisma/schema.prisma` | Unchanged — `Habit` model with `userId` FK |

---

## 6. Current App State

What the app can do end to end as of Session 2:

1. **Visit `http://localhost:4200`** → Landing page with CTA buttons.
2. **Visit `/signin`** → Polished tab-toggle card. Switching tabs clears the form. Client-side validation fires on submit. Server errors show inline.
3. **Sign up** → Name + email + password (min 8 chars). On success, session is created and user lands on `/dashboard`.
4. **Sign in** → Email + password. Correct credentials → `/dashboard`. Wrong credentials → "Incorrect email or password" banner.
5. **Sign out** → Session is destroyed; user is redirected to `/`.
6. **Visit `/dashboard` unauthenticated** → Redirected to `/signin`.
7. **Visit `/dashboard` authenticated** → Fetches habits filtered by `session.user.id`. Each user sees only their own rows.
8. **`GET /api/habits`** → Returns 401 for anonymous requests; returns the authenticated user's habits as JSON for valid sessions.

---

## 7. Known Issues / Shortcuts

- **Dashboard fetch is not debounced on session re-render.** If the session object reference changes due to a background refresh, the fetch fires again. In practice this is harmless since Better Auth keeps sessions stable, but a `useRef` guard could be added later.
- **No loading skeleton on the dashboard.** The list area just shows "Loading…" text while habits are fetching. A proper skeleton would be more polished.
- **Sign-out is optimistic.** If `signOut()` fails (e.g., network error), `router.push("/")` still fires. Better Auth's sign-out is a local session clear + a server request; a failure means the server-side session may linger until it expires naturally (7 days). This is acceptable for now.
- **No "forgot password" flow.** Not in scope for Session 2.
- **The `/api/habits` route only handles `GET`.** `POST`, `DELETE`, etc. will be added in a future session alongside habit CRUD.

---

## 8. Next Session Setup

**Session 3 — Bottom Tab Navigation**

Build a persistent mobile-first layout shell with three tabs: **Today**, **Create New**, and **All Habits**. This is the core navigation frame the app will live in for all future sessions.

### Context to carry forward

- Auth is fully wired. `useSession()` gives `session.user.id`, `session.user.name`, `session.user.email`.
- `/api/habits` (GET, filters by user) is the data endpoint for habit lists.
- The design language: dark midnight background (`#0f1117`), slate cards (`#1a1d2e`), accent green (`#6d9a5b`), Tailwind 4 CSS-first tokens in `globals.css`.
- The `Navbar` component (top bar) is currently used on the landing page, dashboard, etc. Session 3 may replace or supplement it with a bottom tab bar on authenticated screens.

### What Session 3 should build

1. A persistent **bottom tab bar** component visible on all authenticated pages, with three tabs:
   - **Today** — default tab; shows today's habits to complete
   - **+ Create** — opens a form/sheet to add a new habit
   - **All Habits** — the existing list (currently at `/dashboard`)
2. A shared **authenticated layout** (`src/app/(app)/layout.tsx` with the tab bar) that wraps the protected pages.
3. The routes for the three tabs: `/today` (or reuse `/dashboard`), `/create`, `/habits`.
4. Tab bar should be sticky to the bottom, mobile-width, with icon + label for each tab and an active state indicator.
5. The active tab should be highlighted (accent color icon/label).

### Running the stack

```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```

### Auth API quick reference

```ts
// Client
import { useSession, signIn, signUp, signOut } from "@/lib/auth-client";
const { data: session, isPending } = useSession();
// session.user.id, session.user.name, session.user.email

// Server (API routes)
import { auth } from "@/lib/auth";
const session = await auth.api.getSession({ headers: req.headers });
// session.user.id if authenticated; null if not
```
