# Session 9 Handoff — Welcome / Onboarding Flow

---

## 1. User Story

**Name:** Welcome / Onboarding Flow

**Description:**
Add a welcome screen for first-time users. After signing up or signing in for the first time, the user sees a full-screen onboarding page with a value proposition and a "Get started!" button. Once dismissed, it never appears again. This is the final session — the app is feature-complete after this.

**Acceptance Criteria:**

- [x] First-time users see a full-screen welcome page before reaching `/today`
- [x] The welcome page matches the design: centered SVG illustration (phone with bar chart, donut ring, and decorative geometric shapes — no external images), "Practice & track" heading, "Track your progress and keep going!" subtitle, and a full-width blue "Get started!" button
- [x] Tapping "Get started!" dismisses the onboarding and navigates to `/today`
- [x] The onboarding is never shown again for that user — `onboardedAt DateTime?` field added to the `User` model and persisted in the database
- [x] When "Get started!" is tapped, `PATCH /api/user/onboarding` is called to set `onboardedAt` to now
- [x] The `(app)` layout checks the user's `onboardedAt` field via `GET /api/user/onboarding` and calls `router.replace("/welcome")` if null
- [x] Returning users (with `onboardedAt` set) go straight to `/today` as before
- [x] The welcome page has no tab bar and no top bar — standalone full-screen experience
- [x] The welcome page is only accessible to authenticated users (redirects to `/signin` if not logged in)
- [x] The page works well at 375px mobile width and scales up gracefully
- [x] Prisma migration run for the new `onboardedAt` field

---

## 2. What Was Built

### Welcome page (`/welcome`)
A standalone, full-screen client page outside the `(app)` route group. It renders:
- A pure inline SVG composition: a smartphone body with a donut/ring chart on the screen, four coloured bar chart bars (rose, blue, green, peach), and decorative shapes surrounding the phone (teal triangles, a yellow diamond, a pink circle, scattered dots).
- "Practice & track" heading (extrabold, dark).
- "Track your progress and keep going!" subtitle (muted grey).
- A full-width blue rounded button labelled "Get started!".

On mount, it checks the session via `useSession()` and redirects unauthenticated visitors to `/signin`. Clicking "Get started!" calls `PATCH /api/user/onboarding` (fire-and-forget) and immediately navigates to `/today`.

### `/api/user/onboarding` endpoint
- `GET` — returns `{ onboardedAt: string | null }` for the authenticated user.
- `PATCH` — sets `onboardedAt = new Date()` on the user record and returns the updated value.

### `(app)` layout guard
After confirming a valid session, the layout fetches `GET /api/user/onboarding`. If `onboardedAt` is null it calls `router.replace("/welcome")` and keeps showing the loading spinner. If onboarding is confirmed it sets `onboardingChecked = true` and renders the children normally. Errors fall through to allow the user in (fail-open) to avoid accidental lock-out.

### Prisma migration
Migration `20260429103645_add_onboarded_at` — adds a nullable `DateTime` column `onboarded_at` to the `user` table.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Persist flag | `onboardedAt DateTime?` in DB (Option B) | Persists across devices and browsers; survives clearing localStorage |
| Routing | Separate `/welcome` page + redirect from `(app)` layout | Clean separation — welcome page has no chrome (no tab bar / top bar); the layout guard covers all protected routes automatically |
| Redirect method | `router.replace("/welcome")` (not `push`) | Prevents the user from hitting the browser back button to get back into the app before onboarding |
| Auth check on `/welcome` | Client-side `useSession()` + `router.push("/signin")` | Consistent with the rest of the app; no need for a separate middleware |
| SVG illustration | Fully inline SVG in the component | Zero external dependencies or image assets; easily tweakable; correct at any DPI |
| Error fallback in layout | `setOnboardingChecked(true)` on fetch error | Fail-open: a transient 500 should not lock the user out of the whole app |
| Prisma client regen | `npx prisma generate` inside Docker after schema change | The running container's node_modules must be updated before Next.js sees the new field |

---

## 4. Database Migrations

### Migration: `20260429103645_add_onboarded_at`
```sql
ALTER TABLE "user" ADD COLUMN "onboarded_at" TIMESTAMP(3);
```

### Full updated `User` model
```prisma
model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  emailVerified Boolean   @default(false)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  onboardedAt   DateTime?

  sessions      Session[]
  accounts      Account[]

  habits      Habit[]
  completions HabitCompletion[]

  @@map("user")
}
```

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `prisma/schema.prisma` | **Updated** — Added `onboardedAt DateTime?` to the `User` model |
| `prisma/migrations/20260429103645_add_onboarded_at/migration.sql` | **Created** — ALTER TABLE migration adding `onboarded_at` column |
| `src/app/api/user/onboarding/route.ts` | **Created** — `GET` (check status) and `PATCH` (mark onboarded) handlers |
| `src/app/welcome/page.tsx` | **Created** — Standalone welcome/onboarding page with inline SVG illustration |
| `src/app/(app)/layout.tsx` | **Updated** — Fetches onboarding status after session confirms; redirects to `/welcome` if `onboardedAt` is null |

---

## 6. Current App State

End-to-end flow of the completed app:

1. **Visit `http://localhost:4200`** → Public landing page.
2. **Sign up** → Account created → `(app)` layout detects `onboardedAt = null` → redirected to `/welcome`.
3. **`/welcome`** — Full-screen onboarding page. SVG illustration, "Practice & track" heading, subtitle, blue "Get started!" button. No tab bar, no top bar.
4. **Tap "Get started!"** → `PATCH /api/user/onboarding` sets `onboardedAt` → navigated to `/today`.
5. **`/today`** — "Current habits" screen. Dynamic motivational banner reflects today's completion progress. Pending and Completed sections with optimistic toggle. "My stats" link top-right.
6. **`/stats`** — Stats page. Current streak card, weekly completion rate card, 7-day bar chart, per-day breakdown list. Back button returns to `/today`.
7. **`/create`** — Full habit creation form (trigger phrase, action phrase, days of week, label colour). Saved to DB on submit.
8. **`/habits`** — "All habits" screen with day-of-week filter pills. "My stats" link top-right. Each card navigates to the edit page.
9. **`/habits/[id]/edit`** — Edit form pre-filled from DB. Save via PATCH or delete via confirmation modal.
10. **Tab bar** — Three tabs (Today / Create / All habits) navigate correctly; active tab highlighted.
11. **Sign in (returning user)** → `onboardedAt` is set → goes straight to `/today`, welcome screen never shown again.
12. **Sign out** → Hard redirect to `/`.

---

## 7. Known Issues / Future Improvements

- **`completedOn` uses UTC midnight** — users in timezones ahead of UTC may see completions attributed to the wrong calendar day. Fix: derive local date on the client and send it explicitly.
- **Streak counts all days with any completion** — a day with no scheduled habits breaks the streak. This matches the spec but may feel punishing to users.
- **`name` field is redundant** — auto-derived from `trigger + action` and stored but never displayed separately. Could be removed in a schema cleanup.
- **Emoji on `/habits` cards is hardcoded per colour** — no emoji field in schema. Could be a user-selectable field.
- **Day filter on `/habits` is not persisted** — resets to "All days" on navigation. Could persist in URL query params.
- **Stats page empty state for brand-new users** — streak shows 0 and bars are all dashed stubs. Technically correct but could be warmer ("Start your first habit to see stats here!").
- **Welcome page background** — currently white (`bg-white`) to match the design. If the rest of the app is dark-themed, a returning-user might notice the flash. A smooth fade-in transition would polish this.
- **No push notifications / reminders** — a natural next feature: scheduled browser notifications at a user-set time each day.

---

## 8. App Summary — Full Feature Inventory

This is the final session. Below is the complete feature inventory of the finished habit tracker.

### Authentication
- Email + password sign-up and sign-in via **Better Auth**
- Session persisted server-side; checked in every API route and client layout
- Sign-out clears the session and redirects to the public landing page

### Onboarding
- First-time users are automatically redirected to `/welcome` before accessing any protected route
- Welcome page: inline SVG illustration, headline, subtitle, full-width CTA button
- "Get started!" marks `onboardedAt` in the DB — flag is permanent and cross-device

### Habit Management
- **Create** — `/create` form: trigger phrase ("After I, …"), action phrase ("I will, …"), days of week (All / Mon–Sun), label colour (Rose / Blue / Mint / Peach)
- **List** — `/habits` shows all habits with day-filter pills; each card is tappable
- **Edit** — `/habits/[id]/edit` pre-fills the form; supports save (PATCH) and delete (modal confirmation)
- **Colour coding** — four pastel label colours visually distinguish habits across all screens

### Daily Practice (`/today`)
- Shows only habits scheduled for the current day of the week
- **Pending** section with one-tap completion; **Completed** section with one-tap undo
- Optimistic UI updates — no loading spinner on toggle, instant visual feedback
- **Dynamic motivational banner** — message and colour change based on completion ratio (0% / 1–49% / 50–99% / 100% / rest day)

### Stats (`/stats`)
- **Current streak** — consecutive days with ≥1 completion, walking back from yesterday if today has none
- **Weekly completion rate** — completions ÷ scheduled habits across the last 7 days
- **7-day bar chart** — pure CSS, proportional bars; 100% days in green, partial days in accent colour, rest days as dashed stubs
- **Per-day detail list** — completed/total count and percentage for each of the last 7 days

### Navigation
- **Tab bar** — Today / Create / All habits; active tab highlighted
- **Top bar** — app name + sign-out button on every protected page
- **Back buttons** — `/stats` returns to `/today`; `/habits/[id]/edit` returns to `/habits`

### Database (PostgreSQL 17 via Prisma 7)
| Table | Purpose |
|-------|---------|
| `user` | Better Auth users + `onboardedAt` flag |
| `session` | Better Auth sessions |
| `account` | Better Auth OAuth accounts |
| `verification` | Better Auth email verification tokens |
| `habit` | User-created habits (trigger, action, days, colour) |
| `habit_completion` | One row per habit per day completed; unique on `(habitId, completedOn)` |

### API Routes
| Method + Path | Purpose |
|---------------|---------|
| `GET /api/today` | Habits scheduled for today with completion status |
| `POST /api/completions` | Mark a habit complete for today |
| `DELETE /api/completions/[id]` | Undo a completion |
| `GET /api/habits` | All user habits |
| `POST /api/habits` | Create a habit |
| `GET /api/habits/[id]` | Single habit |
| `PATCH /api/habits/[id]` | Update a habit |
| `DELETE /api/habits/[id]` | Delete a habit |
| `GET /api/stats` | Streak, weekly rate, 7-day daily data |
| `GET /api/user/onboarding` | Check if user has been onboarded |
| `PATCH /api/user/onboarding` | Mark user as onboarded (sets `onboardedAt`) |

### Tech Stack
- **Next.js 16** (App Router, client components throughout for interactivity)
- **TypeScript** — strict throughout
- **Prisma 7** — ORM with PostgreSQL 17
- **Better Auth** — email/password authentication
- **Tailwind CSS 4** — utility-first styling with CSS custom properties for the design tokens
- **Docker Compose** — runs Next.js app + PostgreSQL + Adminer (DB viewer) locally

---

*This is the final session. The habit tracker is feature-complete.*
