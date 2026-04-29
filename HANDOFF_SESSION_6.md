# Session 6 Handoff — Edit & Delete Habit

---

## 1. User Story

**Name:** Edit & Delete Habit

**Description:**
Add the ability to edit a habit's fields and delete a habit. Tapping a habit card on the All Habits screen navigates to an edit page. The edit form is pre-filled with the habit's current data. A delete action requires confirmation before removing the habit.

**Acceptance Criteria:**
- [x] Tapping a habit card on `/habits` navigates to `/habits/[id]/edit`
- [x] The edit page pre-fills trigger, action, days, and color from the existing habit
- [x] The edit form reuses the same visual style as the create form (suggestion chips, day selector, color picker)
- [x] Extract shared form fields into a reusable component used by both `/create` and `/habits/[id]/edit` to avoid code duplication
- [x] Client-side validation matches the create form (trigger and action required, at least one day selected)
- [x] Saving calls `PATCH /api/habits/[id]` and redirects back to `/habits`
- [x] `PATCH /api/habits/[id]` validates the session and checks habit ownership before updating
- [x] A "Delete habit" button is visible on the edit page, styled in red/danger
- [x] Tapping delete shows a confirmation modal ("Delete habit?" with Cancel and Delete options)
- [x] Confirming delete calls `DELETE /api/habits/[id]` and redirects to `/habits`
- [x] `DELETE /api/habits/[id]` validates the session and checks habit ownership before deleting
- [x] If a user tries to access an edit page for a habit they don't own, they see a 404 state
- [x] Everything works well at 375px mobile width

---

## 2. What Was Built

### Shared `HabitForm` component
Extracted all form fields (trigger input + suggestion chips, action input + suggestion chips, day selector, color picker, submit button) into `src/components/HabitForm.tsx`. Accepts `initialTrigger`, `initialAction`, `initialDays`, `initialColor`, `submitLabel`, `submitting`, `submitIcon`, and an `onSubmit` callback. Also exports helpers `toSelectedDays` (converts a DB days array to the internal `["ALL"]` / specific-days representation) and `toEffectiveDays` (expands `"ALL"` back to all 7 weekday codes), plus the `DAYS`, `WEEKDAYS`, and `COLORS` constants.

### `/create` page — refactored
Replaced the inline form fields with `<HabitForm>`. The page now only owns the `submitting` state and the POST fetch call.

### `GET/PATCH/DELETE /api/habits/[id]`
New file `src/app/api/habits/[id]/route.ts`. A shared `getOwnedHabit` helper verifies the session and checks `habit.userId === session.user.id`, returning a typed error object on failure or the habit on success. All three handlers call it before doing anything.

- **GET** — returns the habit as JSON.
- **PATCH** — validates trigger, action, and days; updates the record including re-deriving the `name` field.
- **DELETE** — deletes the record and returns `204 No Content`.

### `/habits/[id]/edit` page
Client component that:
1. Fetches the habit on mount via `GET /api/habits/[id]`; shows a friendly 404 state if the fetch fails.
2. Renders `<HabitForm>` pre-filled using `toSelectedDays(habit.days)`.
3. On submit, calls `PATCH /api/habits/[id]` and pushes to `/habits`.
4. Shows a red "Delete habit" button below the form.
5. Tapping delete opens an in-page confirmation modal (blurred backdrop, sheet anchored above the tab bar with `pb-24` on mobile, centred on `sm:` and above). Confirming calls `DELETE /api/habits/[id]` and pushes to `/habits`.

### `/habits` page — cards made tappable
Each habit card is now a `<Link href="/habits/[id]/edit">` with a chevron icon (`›`) on the right and `active:opacity-80` press feedback.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Shared form component | `HabitForm` as a controlled component managing its own field state | Avoids prop-drilling every field; the parent only needs the final validated data on submit |
| Day state representation | `["ALL"]` vs specific day codes internally | Matches the existing create-form logic; `toSelectedDays` / `toEffectiveDays` handle conversion to/from DB format |
| Ownership check | `getOwnedHabit` helper shared by GET/PATCH/DELETE | Single source of truth; avoids repeating session + userId check in each handler |
| Delete confirmation | In-page modal overlay, not a browser `confirm()` | Matches the app's design language; allows custom styling and a loading spinner during deletion |
| Modal bottom offset | `pb-24` on the overlay wrapper | Pushes the sheet above the 80px tab bar so Cancel/Delete buttons are never clipped |
| 404 on unauthorized edit | Fetch error → `loadError` state → friendly 404 UI | Doesn't expose whether the habit exists to another user; no redirect needed |
| `name` field on PATCH | Re-derived as `I will {action} after I {trigger}` | Keeps it consistent with POST; the field is still stored but not displayed |

---

## 4. Database Migrations

No schema changes. The Prisma schema and DB are unchanged from Session 5.

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `src/components/HabitForm.tsx` | **Created** — shared form component; also exports `DAYS`, `WEEKDAYS`, `COLORS`, `toSelectedDays`, `toEffectiveDays` |
| `src/app/(app)/create/page.tsx` | **Refactored** — replaced inline form with `<HabitForm>`; now only owns submitting state + POST call |
| `src/app/api/habits/[id]/route.ts` | **Created** — GET, PATCH, DELETE handlers with ownership check via `getOwnedHabit` helper |
| `src/app/(app)/habits/[id]/edit/page.tsx` | **Created** — edit page: pre-filled form, save via PATCH, delete modal, 404 error state |
| `src/app/(app)/habits/page.tsx` | **Updated** — habit cards are now `<Link>` elements navigating to the edit page; chevron added |

---

## 6. Current App State

End-to-end flow as of Session 6:

1. **Visit `http://localhost:4200`** → Public landing page.
2. **Sign in / Sign up** → Redirected to `/today`.
3. **`/today`** — Placeholder with greeting.
4. **`/create`** — Full habit creation form. Fill trigger + action, pick days + color, tap "Create new habit" → persisted to DB, redirected to `/habits`.
5. **`/habits`** — "All habits" screen with day filter pills. Each habit card is a tappable link with a chevron. Tap any card to go to its edit page.
6. **`/habits/[id]/edit`** — Edit form pre-filled with the habit's data. Change any field and tap "Save changes" → PATCH saved, redirected to `/habits`. Tap "Delete habit" → confirmation modal → Delete → habit removed, redirected to `/habits`.
7. **Tab bar** — All three tabs navigate correctly; active tab highlighted.
8. **Sign out** → Hard redirect to `/`.

---

## 7. Known Issues / Shortcuts

- **Emoji is hardcoded** (`😊` on every card and in the edit form). No emoji field in the schema.
- **"My stats" is still a non-functional placeholder.**
- **`name` field is still redundant** — auto-derived from trigger + action, never displayed. Can be removed in a future cleanup migration.
- **`/today` is still a placeholder.** Habit completion logic is not yet built.
- **Day filter on `/habits` is not persisted** — resets to "All days" on navigation.

---

## 8. Next Session Setup

**Session 7 — Today's Habits + Mark Complete + Undo**

Build the Today screen showing habits scheduled for the current day, split into Pending and Completed sections. Tapping a pending habit marks it complete (moves it to Completed). Tapping a completed habit undoes it (moves it back to Pending). Requires a new `HabitCompletion` model in Prisma to track daily completions.

### Planned scope
- `/today` replaces the placeholder with the "Current habits" design (see design reference — 3rd screen).
- Header shows "Current habits" title + "My stats" placeholder button.
- Shows today's date (e.g. "23rd Jan, Thursday") next to "Pending habits".
- **Pending habits** — list of habits scheduled for today's weekday that have no completion record for today.
- **Completed habits** — habits that have a completion record for today; rendered with strikethrough text and a checkmark.
- Tapping a pending card calls `POST /api/completions` → creates a `HabitCompletion` for today.
- Tapping a completed card calls `DELETE /api/completions/[id]` → removes the completion (undo).
- No full page reload — update state optimistically or re-fetch after each toggle.

### New Prisma model needed

```prisma
model HabitCompletion {
  id          String   @id @default(cuid())
  habitId     String
  userId      String
  completedOn DateTime @db.Date
  createdAt   DateTime @default(now())

  habit Habit @relation(fields: [habitId], references: [id], onDelete: Cascade)
  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([habitId, completedOn])
}
```

Add the back-relation to `Habit`: `completions HabitCompletion[]`

Run migration: `docker exec starter-app npx prisma migrate dev --name add-habit-completion`

### API routes to add

```
GET    /api/today                  — return today's habits with completion status
POST   /api/completions            — mark a habit complete for today { habitId }
DELETE /api/completions/[id]       — undo a completion
```

### Key context to carry forward
- **Day codes**: `"MON"`, `"TUE"`, `"WED"`, `"THU"`, `"FRI"`, `"SAT"`, `"SUN"`.
- **Today's weekday**: `["SUN","MON","TUE","WED","THU","FRI","SAT"][new Date().getDay()]`
- **`completedOn`**: store as a plain date (midnight UTC or local date string) so the unique constraint works correctly per calendar day.
- **Design reference**: 3rd screen — "Current habits" with orange dot + motivational message at top, "Pending habits" section, date label, pending cards (full color, checkmark icon), "Completed habits" section, completed cards (muted, strikethrough).
- **Colors**: 4 pastel hex values — Rose `#f9b4b4`, Blue `#b4c8f9`, Mint `#b4f0dc`, Peach `#f9ddb4`.

### Running the stack
```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```

### Post-restart reminder
After any `docker restart starter-app`, wait ~10 seconds for Next.js to compile before hitting the app.
