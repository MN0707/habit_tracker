# Session 7 Handoff — Today's Habits + Mark Complete + Undo

---

## 1. User Story

**Name:** Today's Habits + Mark Complete + Undo

**Description:**
Build the full Today screen. Show habits scheduled for the current day of the week, split into Pending and Completed sections. Tapping a pending habit marks it as complete for today. Tapping a completed habit undoes the completion. Requires a new `HabitCompletion` model to track per-day completions.

**Acceptance Criteria:**

**Data model & API**
- [x] New `HabitCompletion` Prisma model with `id`, `habitId`, `userId`, `completedOn` (Date), `createdAt`, and a unique constraint on `[habitId, completedOn]`
- [x] Back-relation added to `Habit`: `completions HabitCompletion[]`
- [x] Back-relation added to `User`: `completions HabitCompletion[]`
- [x] Migration runs successfully (`20260429100839_add_habit_completion`)
- [x] `GET /api/today` returns habits scheduled for today's weekday, each annotated with `completed: boolean` and `completionId: string | null`
- [x] `POST /api/completions` accepts `{ habitId }`, creates a completion for today (upsert to be idempotent), and returns the completion record — includes ownership check
- [x] `DELETE /api/completions/[id]` removes a completion record (undo) — includes ownership check
- [x] All three endpoints validate the session and enforce that the habit/completion belongs to the authenticated user

**Today screen UI**
- [x] `/today` page header shows "Current habits" title and a "My stats" placeholder button
- [x] A motivational message banner at the top ("You're doing great! 😃") with decorative dots — static for now
- [x] "Pending habits" section label with today's date formatted (e.g. "29th Apr, Wednesday")
- [x] Pending habits render as full-color pastel cards (matching habit color) with action and trigger text, and a tappable circle icon
- [x] "Completed habits" section label shown only when at least one habit is completed
- [x] Completed habits render with a green checkmark icon and strikethrough muted text
- [x] Tapping a pending habit card calls `POST /api/completions` and moves it to Completed without a full page reload (optimistic update)
- [x] Tapping a completed habit card calls `DELETE /api/completions/[id]` and moves it back to Pending without a full page reload (optimistic update with revert on failure)
- [x] When all habits are completed, "Pending habits" section shows a 🎉 "All done for today!" celebration state
- [x] If no habits are scheduled for today, a friendly empty state with a "Create habit" link is shown
- [x] Everything works well at 375px mobile width

---

## 2. What Was Built

### `HabitCompletion` Prisma model
New table tracking which habits a user completed on which calendar day. The `completedOn` field is a `@db.Date` (date only, no time), and a `@@unique([habitId, completedOn])` constraint ensures at most one completion per habit per day.

### `GET /api/today`
Computes today's weekday code (`"SUN"…"SAT"`) and returns all of the authenticated user's habits that include that code in their `days` array, each annotated with `completed: boolean` and `completionId: string | null` derived from a filtered `include` of `HabitCompletion` records for today's UTC midnight date.

### `POST /api/completions`
Validates the session, checks that `habitId` belongs to the current user, then upserts a `HabitCompletion` for today (idempotent — calling it twice returns the existing record instead of erroring). Returns the record with `201`.

### `DELETE /api/completions/[id]`
Validates the session, checks that the completion's `userId` matches the current user, then deletes it and returns `204 No Content`.

### Today screen (`/today`)
Full client component that:
1. Fetches `/api/today` on mount and stores results in state.
2. Splits habits into `pending` (not completed) and `completed` arrays.
3. Renders the "Current habits" header with "My stats" placeholder button.
4. Renders a decorative motivational banner (orange dot, sparkle, static text).
5. Renders "Pending habits" section with today's date (ordinal formatted) and full-color pastel cards; each card is a `<button>` that calls `markComplete`.
6. Renders a "Completed habits" section (only when non-empty) with muted cards, green checkmark icon, and strikethrough text; each card calls `undoComplete`.
7. Uses **optimistic UI**: state is updated immediately on tap, then corrected if the API call fails.
8. Shows a "All done for today!" celebration when all habits are completed.
9. Shows a "No habits scheduled today" empty state with a "Create habit" link.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| `completedOn` storage | `@db.Date` (midnight UTC) | Ensures the unique constraint operates on calendar day, not timestamp — avoids duplicate-completion bugs around midnight |
| `POST /api/completions` | `upsert` instead of `create` | Idempotent — double-taps or race conditions never cause a unique constraint violation |
| UI update strategy | Optimistic (immediate state update, revert on failure) | Instant feedback; reverts cleanly on network error |
| Day filtering in API | `hasSome: [today]` (days stored as individual codes, never "ALL") | `HabitForm` expands "ALL" to all 7 codes before saving; the DB never contains the literal string "ALL" |
| Date formatting | Custom `ordinal()` + `toLocaleString` | Produces "29th Apr, Wednesday" matching the design exactly without a date library |
| Prisma client | `prisma generate` required after migration + container restart | The Docker container caches the generated client; running `migrate dev` alone isn't enough — generate + restart is needed |

---

## 4. Database Migrations

Migration name: `20260429100839_add_habit_completion`

### Updated Prisma schema (Habit Tracker models only)

```prisma
model Habit {
  id        String   @id @default(cuid())
  name      String
  trigger   String   @default("")
  action    String   @default("")
  days      String[]
  color     String   @default("#f9b4b4")
  createdAt DateTime @default(now())

  userId      String
  user        User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  completions HabitCompletion[]

  @@map("habit")
}

model HabitCompletion {
  id          String   @id @default(cuid())
  habitId     String
  userId      String
  completedOn DateTime @db.Date
  createdAt   DateTime @default(now())

  habit Habit @relation(fields: [habitId], references: [id], onDelete: Cascade)
  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([habitId, completedOn])
  @@map("habit_completion")
}
```

`User` model also gets: `completions HabitCompletion[]`

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `prisma/schema.prisma` | **Updated** — added `HabitCompletion` model; added `completions` back-relation to `Habit` and `User` |
| `prisma/migrations/20260429100839_add_habit_completion/migration.sql` | **Created** — migration for the new table |
| `src/app/api/today/route.ts` | **Created** — GET handler returning today's habits with completion status |
| `src/app/api/completions/route.ts` | **Created** — POST handler to mark a habit complete (upsert) |
| `src/app/api/completions/[id]/route.ts` | **Created** — DELETE handler to undo a completion |
| `src/app/(app)/today/page.tsx` | **Replaced** — full Today screen with pending/completed sections, optimistic toggle, empty states |

---

## 6. Current App State

End-to-end flow as of Session 7:

1. **Visit `http://localhost:4200`** → Public landing page.
2. **Sign in / Sign up** → Redirected to `/today`.
3. **`/today`** — "Current habits" screen. Shows habits scheduled for today split into Pending and Completed. Tapping a pending card marks it complete (moves to Completed section, green checkmark, strikethrough). Tapping a completed card undoes it. When all are done, shows "All done for today!" 🎉. Empty state if no habits are scheduled today.
4. **`/create`** — Full habit creation form (trigger, action, days, color). Saved to DB.
5. **`/habits`** — "All habits" screen with day filter pills. Each card navigates to edit page.
6. **`/habits/[id]/edit`** — Edit form pre-filled. Save via PATCH or delete via confirmation modal.
7. **Tab bar** — All three tabs navigate correctly; active tab highlighted.
8. **Sign out** → Hard redirect to `/`.

---

## 7. Known Issues / Shortcuts

- **Motivational banner is static** — "You're doing great!" regardless of completion ratio. Session 8 will make it dynamic.
- **"My stats" is still a non-functional placeholder** — the button exists but navigates nowhere.
- **`name` field is still redundant** — auto-derived from trigger + action, stored but never displayed.
- **Emoji on `/habits` cards is hardcoded** — no emoji field in schema.
- **Day filter on `/habits` not persisted** — resets to "All days" on navigation.
- **`completedOn` uses UTC midnight** — users in timezones ahead of UTC may see completions attributed to the wrong calendar day. A future fix would use the user's local date.

### Post-restart reminder
After any `docker restart starter-app`, always run:
```bash
docker exec starter-app npx prisma generate
docker restart starter-app
```
Or: just restart — the generated client is already baked in after the first `prisma generate` run during this session.

---

## 8. Next Session Setup

**Session 8 — Daily Encouragement + View My Stats**

### Planned scope
- **Dynamic motivational banner** on the Today screen — message changes based on today's completion ratio (0% → encouraging, 50% → halfway, 100% → celebration).
- **Stats page** (`/stats` or a modal from the "My stats" button) showing:
  - Current streak (consecutive days with ≥1 completion)
  - Weekly completion rate (completions this week / habits scheduled this week)
  - A simple bar chart (7 days, each bar = % of habits completed that day)

### API routes to add
```
GET /api/stats   — returns streak, weeklyRate, and dailyData (array of { date, completed, total })
```

### Key context to carry forward
- **`HabitCompletion` table** now tracks all completions with `completedOn` (UTC midnight date).
- **Day codes**: `"MON"…"SUN"` stored in `habit.days`; today's code = `["SUN","MON","TUE","WED","THU","FRI","SAT"][new Date().getDay()]`.
- **Colors**: Rose `#f9b4b4`, Blue `#b4c8f9`, Mint `#b4f0dc`, Peach `#f9ddb4`.
- **Streak logic**: query `HabitCompletion` grouped by `completedOn` descending; walk back day by day from today; stop when a day has zero completions.
- **Weekly rate**: count distinct `completedOn` values in last 7 days × habits per day vs. total scheduled.
- **Chart**: query completions for the last 7 days, join with habits scheduled per day, compute ratio per day.

### Running the stack
```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```

### Post-restart reminder
After any `docker restart starter-app`, wait ~10 seconds for Next.js to compile before hitting the app.
