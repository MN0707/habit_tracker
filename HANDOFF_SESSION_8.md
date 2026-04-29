# Session 8 Handoff — Daily Encouragement + View My Stats

---

## 1. User Story

**Name:** Daily Encouragement + View My Stats

**Description:**
Make the motivational banner on the Today screen dynamic based on the user's completion progress for the day. Build a stats page accessible from the "My stats" button showing the user's current streak, weekly completion rate, and a 7-day bar chart.

**Acceptance Criteria:**

**Dynamic Encouragement Banner**
- [x] The motivational banner on `/today` changes its message and emoji based on today's completion ratio:
  - 0% completed → "Let's build some habits today! 💪"
  - 1–49% → "Good start, keep going! 🚀"
  - 50–99% → "You're doing great! 😃"
  - 100% → "All done! You're on fire! 🔥"
- [x] The banner updates immediately when a habit is marked complete or undone (no page reload needed) — driven by the same `habits` state array, no extra fetch required
- [x] When no habits are scheduled for today, the banner shows a neutral rest-day message ("Rest day — enjoy the break! 😌")

**Stats Page**
- [x] "My stats" button on `/today` and `/habits` navigates to `/stats`
- [x] `/stats` is a new page inside the `(app)` route group (protected, has tab bar)
- [x] `GET /api/stats` endpoint returns: `streak`, `weeklyRate`, and `dailyData` (array of 7 objects: `{ date, dayLabel, completed, total, rate }`)
- [x] Stats page shows the current streak prominently (🔥 card with number + "day streak" label)
- [x] Stats page shows the weekly completion rate as a percentage (📅 card with `%` + "this week" label)
- [x] Stats page shows a 7-day bar chart where each bar represents the completion rate for that day, labeled with the day abbreviation (Mon, Tue, etc.)
- [x] Bars use the app's accent color and are proportional to the rate (0–100%); 100% days render in success green
- [x] Days with no habits scheduled show a dashed-outline stub bar and a "—" in the detail list
- [x] A back button (`‹`) returns to `/today`
- [x] Everything works well at 375px mobile width

**API**
- [x] `GET /api/stats` validates the session
- [x] Streak calculation: walk backwards from today counting consecutive days with ≥1 completion; if today has zero completions, start counting from yesterday
- [x] Weekly rate: sum of completions in last 7 days divided by sum of habits scheduled per day in last 7 days
- [x] Daily data: for each of the last 7 days, count completions and count habits scheduled for that weekday

---

## 2. What Was Built

### Dynamic motivational banner
The banner in `TodayPage` is now driven by a pure `getBannerMessage(total, completedCount)` function that derives the message and dot colour from the current `habits` state. Because the state is already updated optimistically on every tap, the banner reacts instantly — no additional network call needed.

### `GET /api/stats`
New endpoint that:
1. Fetches all of the user's habits (just `days` field).
2. Builds an array of the last 7 calendar days (UTC midnight).
3. Queries `HabitCompletion` for that 7-day window.
4. Computes `dailyData` (scheduled count, completion count, rate%) for each day.
5. Derives `weeklyRate` from the 7-day totals.
6. Runs a second, all-time `HabitCompletion` query (distinct `completedOn`, descending) to walk backwards and compute the streak.

### `/stats` page
Pure-CSS bar chart — no charting library. Each bar column is a flex child; bar height is computed as `(rate / 100) * 96px` with a minimum of 8 px so a tiny sliver is always visible for partial days. 100%-complete bars render in `--color-success` (green); partial bars use `--color-accent`; zero-scheduled days show a dashed stub. A per-day detail list beneath the chart shows `completed/total` and the `%` value for quick scanning.

### "My stats" navigation
Both `/today` and `/habits` buttons were upgraded from `<button>` to `<Link href="/stats">` — no router.push, just Next.js `<Link>` for instant client-side navigation.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Banner reactivity | Derived from existing `habits` state | Zero extra network calls; banner updates in the same render cycle as the optimistic toggle |
| Bar chart | Pure CSS (flex + inline `height` style) | No dependency on a charting library; total control over appearance; trivially responsive |
| 100% bar colour | `--color-success` (green) | Provides clear positive feedback distinct from the accent colour |
| Streak query | Separate all-time `distinct completedOn` query | The 7-day window used for daily data would truncate streaks longer than a week |
| Streak start | Begin from yesterday if today has 0 completions | Avoids resetting an active streak just because the user hasn't checked in yet today |
| Weekly rate divisor | Sum of scheduled habits per day across 7 days | More accurate than "habits × 7" — accounts for habits that don't run every day |
| Rest-day bar | Dashed stub at 16 px | Keeps the chart proportional; communicates "no data" without looking broken |

---

## 4. Database Migrations

No schema changes this session. All stats are computed at query time from the existing `Habit` and `HabitCompletion` tables.

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `src/app/api/stats/route.ts` | **Created** — GET handler returning streak, weeklyRate, dailyData |
| `src/app/(app)/stats/page.tsx` | **Created** — Stats page with summary cards, 7-day bar chart, and per-day detail list |
| `src/app/(app)/today/page.tsx` | **Updated** — Dynamic banner via `getBannerMessage`; "My stats" `<button>` → `<Link href="/stats">` |
| `src/app/(app)/habits/page.tsx` | **Updated** — "My stats" `<button>` → `<Link href="/stats">` |

---

## 6. Current App State

End-to-end flow as of Session 8:

1. **Visit `http://localhost:4200`** → Public landing page.
2. **Sign in / Sign up** → Redirected to `/today`.
3. **`/today`** — "Current habits" screen. Dynamic motivational banner reflects today's progress. Pending and Completed sections. Optimistic toggle on tap. "My stats" link top-right.
4. **`/stats`** — Stats page. Streak card, weekly rate card, 7-day bar chart, per-day list. Back button returns to `/today`.
5. **`/create`** — Full habit creation form (trigger, action, days, colour). Saved to DB.
6. **`/habits`** — "All habits" screen with day filter pills. "My stats" link top-right. Each card navigates to edit page.
7. **`/habits/[id]/edit`** — Edit form pre-filled. Save via PATCH or delete via confirmation modal.
8. **Tab bar** — Three tabs (Today / Create / All habits) navigate correctly; active tab highlighted.
9. **Sign out** → Hard redirect to `/`.

---

## 7. Known Issues / Shortcuts

- **`completedOn` uses UTC midnight** — users in timezones ahead of UTC may see completions attributed to the wrong calendar day. A future fix would use the user's local date.
- **Streak counts all days with any completion** — it does not check whether the user had habits scheduled on that day. A "rest day with no habits" breaks the streak. This matches the acceptance criteria but may feel punishing.
- **`name` field is still redundant** — auto-derived from trigger + action, stored but never displayed.
- **Emoji on `/habits` cards is hardcoded** — no emoji field in schema.
- **Day filter on `/habits` not persisted** — resets to "All days" on navigation.
- **Stats page has no empty state for brand-new users** — streak shows 0 and the bar chart shows all dashed stubs, which is technically correct but could be warmer.

---

## 8. Next Session Setup

**Session 9 — Welcome / Onboarding Flow**

### Planned scope
First-time users (or users with no habits) see a welcome/onboarding screen with:
- An illustration or icon
- Value proposition text ("Practice & track / Track your progress and keep going!")
- A "Get started!" call-to-action button
- Shown **only once** — after dismissal it is never shown again
- Matches the leftmost screen in the design reference

### Implementation options to consider
- **Option A — localStorage flag**: Set `onboarding_seen=true` after the user taps "Get started!". Cheap, no DB change. Resets if the user clears storage.
- **Option B — DB column**: Add `onboardedAt DateTime?` to the `User` model. Persists across devices.
- **Recommended**: Option B for correctness; Option A acceptable if speed is the priority.

### Routing options
- **`/welcome` page with redirect**: Show on first visit to `/today` if user has never onboarded; redirect back to `/today` after "Get started!".
- **Overlay on `/today`**: Render a full-screen overlay instead of navigating away.

### Key context to carry forward
- **Colors**: Rose `#f9b4b4`, Blue `#b4c8f9`, Mint `#b4f0dc`, Peach `#f9ddb4`. Accent `#6d9a5b`. Background `#0f1117`.
- **Day codes**: `"MON"…"SUN"` stored in `habit.days`.
- **`HabitCompletion` table** tracks all completions with `completedOn` (UTC midnight date).
- **Auth**: Better Auth — session checked via `useSession()` on the client or `auth.api.getSession()` in API routes.

### Running the stack
```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```

### Post-restart reminder
After any `docker restart starter-app`, wait ~10 seconds for Next.js to compile before hitting the app.
