# Session 3 Handoff — Bottom Tab Navigation

---

## 1. User Story

**Name:** Bottom Tab Navigation

**Description:**
Build a persistent mobile-first bottom tab bar that serves as the primary navigation for all authenticated screens. It has three tabs: Today, Create New, and All Habits. This layout shell wraps every protected page going forward.

**Acceptance Criteria:**
- [x] A shared authenticated layout (`src/app/(app)/layout.tsx`) wraps all protected pages and includes the bottom tab bar
- [x] Bottom tab bar is fixed to the bottom of the viewport with three tabs: Today, + Create, All Habits
- [x] Each tab has an icon and a label beneath it
- [x] The active tab is visually highlighted (accent color for icon and label)
- [x] Tapping a tab navigates to the correct route (`/today`, `/create`, `/habits`)
- [x] `/today` is the default landing page after sign-in (redirect updated from `/dashboard` to `/today`)
- [x] The tab bar is not visible on unauthenticated pages (`/`, `/signin`)
- [x] Unauthenticated users visiting any tab route are redirected to `/signin`
- [x] The existing habits list from `/dashboard` is moved to `/habits` (All Habits tab)
- [x] `/today` and `/create` are placeholder pages with the page title displayed
- [x] The top Navbar is replaced on tab pages with a minimal `AppTopBar` (app name + sign-out)
- [x] Everything works well at 375px mobile width and scales up gracefully

---

## 2. What Was Built

### Route group `(app)`
A Next.js App Router **route group** at `src/app/(app)/` groups all authenticated pages under a shared layout. The parentheses in the folder name mean it has zero effect on the URL — `/today`, `/create`, and `/habits` are all top-level routes.

### `(app)/layout.tsx` — authenticated shell
A client-component layout that:
1. Calls `useSession()` to check auth state
2. While `isPending`, renders a full-screen "Loading…" text
3. Once resolved, if no session → `router.push("/signin")`
4. If session is present, renders: `AppTopBar` + `<main>` + `TabBar`
5. Adds `pb-24` bottom padding to `<main>` so no content hides behind the fixed tab bar

All three page components (`today`, `create`, `habits`) are automatically auth-guarded by this layout — they don't need their own redirect logic.

### `TabBar` component
Fixed to the bottom of the viewport (`position: fixed`). Three tabs:
- **Today** — calendar SVG icon
- **Create** — plus-circle SVG icon (slightly larger at 26px, visually primary)
- **All Habits** — bullet-list SVG icon

Active tab detection uses `usePathname()`. A tab is active when `pathname === tab.href` or starts with `tab.href + "/"` (future nested routes are handled automatically). Active tab: icon and label both switch to `var(--color-accent)`. Includes `padding-bottom: env(safe-area-inset-bottom, 0px)` for iPhone notch/home-indicator clearance.

All icons are **inline SVGs** — no icon library package required, no Docker rebuild needed.

### `AppTopBar` component
Replaces the old `Navbar` on authenticated pages. Minimal:
- Left: `◈ Habit Tracker` linked to `/today`
- Right: user email (hidden on `< sm`) + Sign out button
- Sign-out calls `await signOut()` then `window.location.href = "/"` (hard redirect to avoid the session-race bug fixed in Session 2)
- Height: `h-14` (56px), sticky at top, blurred background

### Tab pages
| Route | Status | Content |
|-------|--------|---------|
| `/today` | Placeholder | Greeting with user name, empty state card pointing to `+` tab |
| `/create` | Placeholder | "Coming in Session 4" card |
| `/habits` | Live | Full habits list fetched from `/api/habits`, filtered by user |

### Routing changes
- Sign-in/sign-up success redirect: `/dashboard` → `/today`
- `/dashboard` is now a server component that calls `redirect("/today")` — old bookmarks still work

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Route group `(app)` | `src/app/(app)/` | Groups protected pages under one shared layout without changing URLs; clean separation from public pages |
| Auth guard in layout (not middleware) | `useSession` in layout client component | Consistent with the existing pattern; no separate `middleware.ts` or cookie-reading needed |
| Inline SVG icons | Hand-written SVG | No new npm package; no Docker rebuild; full control over stroke colour and active state |
| `window.location.href` for sign-out | Hard navigation | Prevents the session-race bug from Session 2 (dashboard `useEffect` routing to `/signin` before our redirect fires) |
| `pb-24` on `<main>` | Fixed pixel buffer | Tab bar is `~64px` tall + safe-area; 96px (`pb-24`) ensures no content is hidden behind it on any device |
| `/dashboard` kept as redirect | `redirect("/today")` server component | Preserves any existing bookmarks or links without a 404 |
| No Navbar on `(app)` pages | `AppTopBar` instead | Navbar was designed for public pages; authenticated shell needs a simpler, more minimal header |

---

## 4. Database Migrations

No schema changes in Session 3. Prisma schema unchanged.

---

## 5. Key Files Changed

| File | Change |
|------|--------|
| `src/app/(app)/layout.tsx` | **New** — authenticated shell: auth guard, `AppTopBar`, `<main>`, `TabBar` |
| `src/app/(app)/today/page.tsx` | **New** — Today placeholder page |
| `src/app/(app)/create/page.tsx` | **New** — Create placeholder page |
| `src/app/(app)/habits/page.tsx` | **New** — All Habits page (habits list moved from `/dashboard`) |
| `src/components/TabBar.tsx` | **New** — fixed bottom nav with 3 tabs, inline SVG icons, active state |
| `src/components/AppTopBar.tsx` | **New** — minimal top bar for authenticated pages (app name + sign-out) |
| `src/app/dashboard/page.tsx` | Replaced with `redirect("/today")` server component |
| `src/app/signin/page.tsx` | Post-auth redirect changed from `/dashboard` to `/today` |

**Unchanged:**
| File | Purpose |
|------|---------|
| `src/components/Navbar.tsx` | Still used on the public landing page (`/`) |
| `src/app/page.tsx` | Landing page — unchanged |
| `src/app/api/habits/route.ts` | Habits API — unchanged |
| `src/lib/auth.ts` / `auth-client.ts` | Auth config — unchanged |
| `prisma/schema.prisma` | Schema — unchanged |

---

## 6. Current App State

End-to-end flow as of Session 3:

1. **Visit `http://localhost:4200`** → Public landing page with Navbar (unchanged).
2. **Sign up / Sign in** → Redirected to `/today` (new default).
3. **`/today`** — Authenticated. `AppTopBar` at top, bottom tab bar visible. Placeholder content with empty-state card.
4. **`/create`** — "Coming in Session 4" placeholder.
5. **`/habits`** — Full habits list fetched from `/api/habits`, scoped to the signed-in user.
6. **Tab bar** — Three tabs always visible on authenticated pages. Active tab highlighted in accent green. Inactive tabs dimmed.
7. **Sign out** (from `AppTopBar`) — Session cleared, hard redirect to `/`.
8. **Visit `/today`, `/create`, or `/habits` unauthenticated** — Redirected to `/signin` by the `(app)` layout.
9. **Visit `/dashboard`** — Server-side redirect to `/today`.
10. **Visit `/` or `/signin`** — No tab bar shown; Navbar or standalone auth page respectively.

---

## 7. Known Issues / Shortcuts

- **`/today` and `/create` are placeholders.** Today needs habit completion logic (Session 5+); Create needs the full form (Session 4).
- **No loading skeleton in `AppLayout`.** The `isPending` state shows plain "Loading…" text. A skeleton/spinner could be added later.
- **Active tab detection is pathname-prefix only.** If a future route like `/habits/123` exists, the All Habits tab stays active — this is intentional and correct.
- **`(app)/layout.tsx` is a client component.** This means all pages inside `(app)` cannot export server-side `metadata`. Per-page metadata would need a separate server wrapper if required.
- **`/dashboard` redirect is a server-side `redirect()`**, which means it works for direct URL visits but not for client-side `router.push("/dashboard")` calls from old code. All known call sites have been updated.

---

## 8. Next Session Setup

**Session 4 — Create New Habit Form**

Build the full habit creation form behind the `+` tab (`/create`). A design screenshot will be provided at the start of the session.

### Context to carry forward

- **Route**: `/create` → `src/app/(app)/create/page.tsx` — currently a placeholder; replace it entirely.
- **API**: `POST /api/habits` does not exist yet. Session 4 must add it. The GET handler is at `src/app/api/habits/route.ts` — add a `POST` export in the same file.
- **Schema**: The current `Habit` model only has `id`, `name`, `createdAt`, `userId`. Session 4 will need to extend it with new fields (trigger, action, days of week, color). This will require a Prisma migration.
- **Auth**: `auth.api.getSession({ headers: req.headers })` for server-side session in API routes.
- **Design tokens** (from `globals.css`):
  ```
  --color-midnight: #0f1117
  --color-slate-dark: #1a1d2e
  --color-slate-border: #2a2d3e
  --color-accent: #6d9a5b
  --color-accent-light: #8ab87a
  --color-text-primary: #e2e8f0
  --color-text-muted: #94a3b8
  --color-text-dim: #64748b
  --color-danger: #ef4444
  ```
- **Layout**: The `(app)` layout already provides `AppTopBar` and `TabBar` — the `/create` page only needs to render its form content inside `<main>`.

### Anticipated schema additions for Session 4

```prisma
model Habit {
  id        String   @id @default(cuid())
  name      String
  trigger   String?  // "After I..."
  action    String?  // "I will..."
  days      String[] // e.g. ["MON", "WED", "FRI"]
  color     String?  // hex or token name
  createdAt DateTime @default(now())

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("habit")
}
```
*(Exact fields depend on the design screenshot provided in Session 4.)*

### Running the stack

```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```
