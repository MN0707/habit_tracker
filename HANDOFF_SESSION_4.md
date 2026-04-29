# Session 4 Handoff — Create New Habit

---

## 1. User Story

**Name:** Create New Habit

**Description:**
Build the full habit creation form on the `/create` page. The user defines a habit by filling in a trigger ("After I, brush my teeth"), an action ("I will, go for a walk"), selecting which days to be reminded, and picking a label color. Saving persists the habit to the database.

**Acceptance Criteria:**
- [x] `/create` page shows a form matching the design: "After I," trigger field, "I will," action field, day selector, color picker, and a "Create new habit" button
- [x] Trigger and action fields are text inputs with placeholder text
- [x] Below each input, tappable suggestion chips pre-fill that field when tapped
- [x] Day-of-week selector shows All days, Mon, Tue, Wed, Thu, Fri, Sat, Sun as toggleable pills — multiple can be selected; "All days" selects/deselects all
- [x] Color picker shows 4 color dot options; one is selected by default
- [x] Client-side validation: trigger and action are required; at least one day must be selected
- [x] Submitting the form calls `POST /api/habits` with the form data
- [x] `POST /api/habits` validates the session, creates the habit in the database, and returns the new habit as JSON
- [x] Prisma schema extended with `trigger`, `action`, `days` (String array), and `color` fields; migration run
- [x] After successful creation, the user is redirected to `/habits` where the new habit appears in the list
- [x] The form works well at 375px mobile width
- [x] A back/cancel button or link returns to the previous page

---

## 2. What Was Built

### `/create` page — full form
Replaced the Session 3 placeholder entirely. The page is a client component with controlled form state (no form library — just `useState`). Layout:
1. **Page header row** — "← Back" link (left), "New habit" title (center), "Cancel" link (right). Both links go to `/habits`.
2. **"After I," section** — text input + 5 suggestion chips that pre-fill the input on tap.
3. **"I will," section** — text input + 5 suggestion chips.
4. **Day selector** — 8 pills (All days + Mon–Sun). "All days" is selected by default. Toggling individual days removes "All days"; once all 7 weekdays are individually selected it collapses back to "All days". Selecting "All days" selects all.
5. **Color picker** — 4 pastel dot buttons. Selected dot gets a ring + scale-up. Default is Rose (#f9b4b4).
6. **"Create new habit" button** — shows a spinner while submitting.

### `POST /api/habits`
Added to `src/app/api/habits/route.ts` alongside the existing GET. Validates session, checks that `trigger` and `action` are non-empty strings and `days` is a non-empty array, then creates the habit. The `name` field (legacy) is auto-derived as `"I will {action} after I {trigger}"`.

### Habit list update (`/habits`)
Updated to consume the new fields. Each habit card has:
- A colored left bar using the habit's `color` value
- Bold action line ("I will …")
- Muted trigger line ("After I, …")
- Dimmed days row ("MON · WED · FRI")

### Prisma migration
`prisma migrate reset` was required to resolve migration drift from prior manual setup, then `prisma migrate dev --name add_habit_fields` was run. After migration, `prisma generate` was run inside the container to rebuild the Prisma client.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Form state | `useState` only | Form is simple enough; no form library needed |
| Chip data | Hardcoded arrays in the page file | Static suggestions; no DB query needed |
| "All days" logic | Synthetic `"ALL"` value, expanded to `["MON"…"SUN"]` on submit | Keeps UI state simple; API always receives concrete day codes |
| Day codes | `"MON"`, `"TUE"`, etc. | Short, locale-neutral, easy to filter by in future queries |
| Colors | 4 pastel hex values: Rose `#f9b4b4`, Blue `#b4c8f9`, Mint `#b4f0dc`, Peach `#f9ddb4` | Match the design's pastel dot palette; stored as raw hex for flexibility |
| `name` field kept | Auto-derived string | Avoids a breaking schema change; can be removed when the habits list no longer uses it |
| `prisma generate` after migration | Run inside Docker container | The container's `node_modules` is the authoritative Prisma client; file-system edits alone don't update it |

---

## 4. Database Migrations

**Migration:** `20260429093412_add_habit_fields`

Full updated Prisma schema for the Habit model:

```prisma
model Habit {
  id        String   @id @default(cuid())
  name      String
  trigger   String   @default("")
  action    String   @default("")
  days      String[]
  color     String   @default("#f9b4b4")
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
| `prisma/schema.prisma` | Added `trigger`, `action`, `days`, `color` fields to `Habit` |
| `prisma/migrations/20260429093412_add_habit_fields/migration.sql` | **New** — full schema migration (reset + add fields) |
| `src/app/api/habits/route.ts` | Added `POST` export; updated `GET` select to include new fields |
| `src/app/(app)/create/page.tsx` | **Replaced** placeholder with full form (trigger, action, days, color, validation, submit) |
| `src/app/(app)/habits/page.tsx` | Updated `Habit` interface and card UI to show trigger, action, days, color bar |

**Unchanged:**
| File | Purpose |
|------|---------|
| `src/app/(app)/layout.tsx` | Authenticated shell — no changes needed |
| `src/components/TabBar.tsx` | Bottom nav — no changes needed |
| `src/components/AppTopBar.tsx` | Top bar — no changes needed |
| `src/lib/auth.ts` / `auth-client.ts` | Auth config — unchanged |

---

## 6. Current App State

End-to-end flow as of Session 4:

1. **Visit `http://localhost:4200`** → Public landing page.
2. **Sign in / Sign up** → Redirected to `/today`.
3. **`/today`** — Placeholder with greeting.
4. **`/create`** — Full habit creation form. Fill trigger + action, pick days + color, tap "Create new habit" → persisted to DB, redirected to `/habits`.
5. **`/habits`** — Lists all habits with colored left bar, action, trigger, and day codes per card.
6. **Tab bar** — All three tabs navigate correctly; active tab highlighted.
7. **Sign out** → Hard redirect to `/`.

---

## 7. Known Issues / Shortcuts

- **`name` field is redundant.** It's auto-derived from trigger + action and stored in the DB, but the habits list no longer displays it. Can be removed in a future cleanup migration.
- **No edit or delete on habits.** Cards are read-only for now.
- **`/today` is still a placeholder.** Habit completion logic is not yet built.
- **Suggestion chips are hardcoded.** They could evolve to be personalised based on the user's existing habits (deferred).
- **No server-side validation beyond nullability.** Day code values are trusted from the client; no enum enforcement in the DB.
- **After `prisma migrate`, `prisma generate` must be re-run inside the container.** This is a known friction point with the Docker dev setup; worth documenting in a project README.

---

## 8. Next Session Setup

**Session 5 — View All Habits (All Habits screen)**

Build the full "All habits" screen matching the second screen in the design: day-of-week filter tabs at the top (All days, Mon, Tue, Wed, Thu, Fri, Sat, Sun), and habit cards styled like the design (colored pill background, emoji icon, bold habit name, trigger subtitle).

### Context to carry forward

- **Route**: `/habits` → `src/app/(app)/habits/page.tsx` — currently shows a plain list; replace with the tabbed, card-based design from the "All habits" screen.
- **API**: `GET /api/habits` returns `{ id, name, trigger, action, days, color, createdAt }` for the signed-in user. No changes needed to the API unless filtering by day is moved server-side.
- **Day filter logic**: Client-side — filter `habits` by whether the selected day tab is in `habit.days`. When "All days" is selected, show all habits.
- **Card design** (from design screenshot): Rounded card with a solid pastel background matching the habit's `color`, a smiley emoji icon on the left, bold "I will …" name, and "After I, …" subtitle in lighter text.
- **Day codes stored**: `"MON"`, `"TUE"`, `"WED"`, `"THU"`, `"FRI"`, `"SAT"`, `"SUN"` (or `["MON"…"SUN"]` for "All days" habits).

### Running the stack

```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```

### Post-restart reminder

After any `docker restart starter-app`, wait ~10 seconds for Next.js to compile before hitting the app.
