# Session 5 Handoff — View All Habits

---

## 1. User Story

**Name:** View All Habits

**Description:**
Redesign the `/habits` page to match the "All habits" screen from the design. Add day-of-week filter tabs at the top that let the user filter their habits by scheduled day. Style habit cards with pastel backgrounds matching each habit's color, an emoji icon, and the trigger/action text.

**Acceptance Criteria:**
- [x] `/habits` page has an "All habits" title at the top with a "My stats" link/button (non-functional placeholder)
- [x] A horizontal scrollable row of day filter pills: All days, Mon, Tue, Wed, Thu, Fri, Sat, Sun
- [x] "All days" is selected by default and shows all habits
- [x] Selecting a day pill filters the list to only habits scheduled for that day
- [x] Only one day pill is active at a time (single-select, not multi)
- [x] Each habit card has: a rounded pastel background matching the habit's `color`, an emoji icon on the left, the action text bold ("I will …"), and the trigger text below in lighter/muted style ("After I, …")
- [x] Cards are full-width and stacked vertically with spacing between them
- [x] If no habits exist or none match the selected day, show a friendly empty state
- [x] The page fetches habits from `GET /api/habits` (no API changes needed)
- [x] Everything works well at 375px mobile width

---

## 2. What Was Built

### `/habits` page — full redesign

Replaced the plain list from Session 4 with the full "All habits" design. The page is a client component with two pieces of state: the full habits array (fetched on mount) and the active day filter.

**Layout:**
1. **Header row** — "All habits" title (left) + "My stats" button with a bar chart SVG icon (right, non-functional placeholder).
2. **Day filter pills** — horizontally scrollable row with `overflow-x-auto` and `scrollbar-width: none` to hide the scrollbar. Pills: All days, Mon, Tue, Wed, Thu, Fri, Sat, Sun. Single-select; active pill is white with dark text, inactive pills are outline-only.
3. **Habit cards** — full-width rounded cards (`rounded-2xl`) with `backgroundColor` set inline to the habit's stored hex color. Left side: 44px frosted emoji circle (`bg-white/50`). Right side: bold "I will {action}" + muted "After I, {trigger}".
4. **Empty state** — shows a 🌱 emoji, a message that changes based on whether there are no habits at all vs. no habits on the selected day, and a "Create habit" link when the list is completely empty.

No API changes were made. Filtering is done entirely client-side.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Filter approach | Client-side `Array.filter` | Habit counts are small per-user; no round-trip needed for day filtering |
| Active pill state | `useState<DayFilter>("ALL")` | Single-select, ephemeral UI state — no URL/query-param needed for now |
| Card background | Inline `style={{ backgroundColor: habit.color }}` | The hex values are arbitrary strings from the DB; Tailwind can't generate them dynamically |
| Text color on cards | `text-gray-800` / `text-gray-500` | Pastel backgrounds are always light, so dark text provides contrast regardless of which color is chosen |
| Emoji | Hardcoded `😊` on every card | No emoji field in the schema; consistent default matches the design aesthetic; easy to add per-habit emoji later |
| Scrollbar hiding | `style={{ scrollbarWidth: "none" }}` inline | Tailwind 4 doesn't have a built-in `scrollbar-hide` utility; inline style is the cleanest cross-browser option |
| "My stats" | Non-functional button placeholder | Deferred — no stats data exists yet |

---

## 4. Database Migrations

No schema changes. The Prisma schema and DB are unchanged from Session 4.

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `src/app/(app)/habits/page.tsx` | **Replaced** — full redesign: day filter pills, pastel cards with emoji, friendly empty state |

**Unchanged:**
| File | Purpose |
|------|---------|
| `src/app/api/habits/route.ts` | GET and POST — no changes needed |
| `prisma/schema.prisma` | No schema changes |
| `src/components/TabBar.tsx` | Bottom nav — unchanged |
| `src/components/AppTopBar.tsx` | Top bar — unchanged |
| `src/app/(app)/create/page.tsx` | Create form — unchanged |

---

## 6. Current App State

End-to-end flow as of Session 5:

1. **Visit `http://localhost:4200`** → Public landing page.
2. **Sign in / Sign up** → Redirected to `/today`.
3. **`/today`** — Placeholder with greeting.
4. **`/create`** — Full habit creation form. Fill trigger + action, pick days + color, tap "Create new habit" → persisted to DB, redirected to `/habits`.
5. **`/habits`** — "All habits" screen with day filter pills. Shows all habits by default; tap a day pill to filter by that day. Each habit renders as a pastel card with emoji + bold action + muted trigger. Empty states for no habits and no-match-on-day are both handled.
6. **Tab bar** — All three tabs navigate correctly; active tab highlighted.
7. **Sign out** → Hard redirect to `/`.

---

## 7. Known Issues / Shortcuts

- **Emoji is hardcoded** (`😊` on every card). No emoji field in the schema. Can be added as an optional field in a future session.
- **"My stats" is a non-functional placeholder.** No statistics data is collected or displayed yet.
- **`name` field is still redundant.** Auto-derived from trigger + action; the habits list no longer displays it. Can be removed in a future cleanup migration.
- **No edit or delete on habits.** Cards are read-only; tapping does nothing.
- **`/today` is still a placeholder.** Habit completion logic is not yet built.
- **Day filter is not persisted.** Navigating away and back resets to "All days" — acceptable for now.

---

## 8. Next Session Setup

**Session 6 — Edit & Delete Habit**

Add the ability to edit a habit's fields and delete a habit (with a confirmation step).

### Planned scope
- Tapping a habit card on `/habits` navigates to an edit page (e.g. `/habits/[id]/edit`).
- The edit page pre-fills all fields (trigger, action, days, color) from the existing habit.
- Saving calls `PATCH /api/habits/[id]` and redirects back to `/habits`.
- A "Delete" button on the edit page shows a confirmation dialog/modal, then calls `DELETE /api/habits/[id]` and redirects to `/habits`.

### API to add
```
PATCH  /api/habits/[id]   — update trigger, action, days, color for the user's own habit
DELETE /api/habits/[id]   — delete the user's own habit (ownership check required)
```

### Key context to carry forward
- **Route**: `/habits` → `src/app/(app)/habits/page.tsx` — now the styled list; habit cards should become tappable links.
- **Create form**: `src/app/(app)/create/page.tsx` — reuse or extract the form fields as a shared component for the edit page to avoid duplication.
- **Day codes**: `"MON"`, `"TUE"`, `"WED"`, `"THU"`, `"FRI"`, `"SAT"`, `"SUN"`.
- **Colors**: 4 pastel hex values — Rose `#f9b4b4`, Blue `#b4c8f9`, Mint `#b4f0dc`, Peach `#f9ddb4`.
- **Ownership check**: Always verify `habit.userId === session.user.id` before allowing PATCH or DELETE.

### Running the stack
```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```

### Post-restart reminder
After any `docker restart starter-app`, wait ~10 seconds for Next.js to compile before hitting the app.
