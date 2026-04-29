# Session 1 Handoff — Project Scaffolding & DB Setup

---

## 1. User Story

**Name:** Project Scaffolding & DB Setup

**Description:**
Initialize the full project with Next.js 16, TypeScript, Tailwind 4, Prisma 7, Better Auth, and PostgreSQL 17. Set up the folder structure, configure all tooling, connect to the database, and deliver a minimal "Habit Tracker" landing page confirming everything works end to end.

**Acceptance Criteria:**
- [x] Next.js 16 app runs locally with TypeScript and Tailwind 4 configured
- [x] Prisma 7 is installed and connected to a PostgreSQL 17 database
- [x] Initial Prisma schema contains a `Habit` model (id, name, createdAt)
- [x] `npx prisma migrate dev` runs successfully and creates the table
- [x] A landing page at "/" renders with "Habit Tracker" title styled with Tailwind
- [x] Better Auth is installed and configured (auth routes exist) — sign-up/sign-in UI deferred to Session 2
- [x] Mobile-first viewport meta tag and responsive base setup are in place
- [x] Clean folder structure: /app, /components, /lib, /prisma

---

## 2. What Was Built

The project is built on top of a pre-configured fullstack starter kit that ships Next.js 16, TypeScript, Tailwind 4, Prisma 7, Better Auth, and PostgreSQL 17 running in Docker. The starter kit was adapted for the Habit Tracker:

- The placeholder `Idea` model was removed from the Prisma schema and replaced with a `Habit` model (id, name, createdAt, userId).
- The landing page (`/`) was rewritten with "Habit Tracker" branding and a mobile-first, single-column layout.
- The Navbar was updated to say "◈ Habit Tracker" and link to "My Habits" for signed-in users.
- The dashboard page was updated to display habits (name + createdAt) from the database instead of ideas.
- The seed file was updated to seed 3 example habits for the demo user.
- Layout metadata was updated (title: "Habit Tracker", description) and a proper `viewport` export was added for mobile.
- The `/api/ideas` route was updated to query `prisma.habit` (route path kept as-is; will be renamed in a future session).

The entire stack runs via a single Docker Compose command with hot-reload for frontend changes.

---

## 3. Technical Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Runtime environment | Docker Compose | Ships the full stack (Next.js + PostgreSQL + Adminer) with zero local dependencies beyond Docker |
| ORM | Prisma 7 + `@prisma/adapter-pg` | Type-safe queries, migration tooling, works with the native `pg` driver |
| Auth | Better Auth 1.6 | Lightweight, fully self-hosted, email/password + session management out of the box |
| CSS | Tailwind 4 (CSS-first config via `@theme`) | No `tailwind.config.js` needed; design tokens live in `globals.css` |
| Font | DM Sans + JetBrains Mono via Google Fonts | Clean, readable font pair already configured in the starter |
| Landing page layout | Single-column, `max-w-lg` | Mobile-first; feature cards stack vertically, naturally readable on phone screens |

---

## 4. Database Migrations

**Current `prisma/schema.prisma` (business model section):**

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

The `User`, `Session`, `Account`, and `Verification` models are the standard Better Auth tables and are unchanged.

**To run migrations inside Docker:**
```bash
docker compose exec app npx prisma migrate dev --name init
```

**Or with db push (faster, no migration file):**
```bash
docker compose exec app npx prisma db push
```

The entrypoint script (`entrypoint.sh`) runs `prisma migrate deploy` automatically on every container start, so the `habit` table is created without manual intervention.

---

## 5. Key Files Changed

| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Replaced `Idea` model with `Habit` (id, name, createdAt, userId) |
| `prisma/seed.ts` | Seeds 3 example habits for demo user instead of ideas |
| `src/app/layout.tsx` | Updated metadata (title, description) and added `viewport` export for mobile |
| `src/app/page.tsx` | Rewrote landing page with Habit Tracker branding, mobile-first single-column layout |
| `src/app/dashboard/page.tsx` | Updated to display habits list from DB instead of ideas table |
| `src/components/Navbar.tsx` | Changed logo to "◈ Habit Tracker", renamed Dashboard link to "My Habits" |
| `src/app/api/ideas/route.ts` | Updated to query `prisma.habit` |

**Unchanged but important:**
| File | Purpose |
|------|---------|
| `src/lib/auth.ts` | Better Auth server config (email/password provider, DB adapter) |
| `src/lib/auth-client.ts` | Better Auth client hooks (`useSession`, `signOut`, `signIn`, `signUp`) |
| `src/lib/prisma.ts` | Singleton Prisma client with `pg` adapter |
| `src/app/api/auth/[...all]/route.ts` | Better Auth catch-all API route |
| `src/app/signin/page.tsx` | Existing sign-in/sign-up form (will be styled in Session 2) |
| `docker-compose.yml` | Runs PostgreSQL 17, Adminer, and Next.js app |

---

## 6. Current App State

What the app can do end to end:

1. **Visit `http://localhost:4200`** → See the Habit Tracker landing page with branding, feature highlights, and CTA buttons.
2. **Visit `/signin`** → Sign up with email + password or sign in (functional, minimal UI).
3. **Visit `/dashboard`** → Protected page; redirects to `/signin` if not authenticated. When signed in, displays the list of habits from PostgreSQL.
4. **Auth session** → Better Auth creates a session cookie; `useSession()` hook works across all client pages.
5. **Database** → `habit` table exists in PostgreSQL; seeded with 3 rows for the demo user.
6. **Adminer at `http://localhost:8080`** → Browse the database visually.

---

## 7. Known Issues / Shortcuts

- The `/api/ideas` route path was kept as-is (not renamed to `/api/habits`). This is intentional for now — rename in a future session when the API surface stabilises.
- The sign-in/sign-up page UI is the starter kit default (form fields, minimal styling). Session 2 will redesign this to match the Habit Tracker aesthetic.
- The dashboard shows all habits from the DB without filtering by session user. Session 2 will add `userId` filtering once auth is fully wired.
- There is no CRUD for habits yet — Session 2 introduces the full sign-up/sign-in flow; habit creation comes later.
- The `DATABASE_URL` in `docker-compose.yml` is hardcoded for local dev. Production would use a managed Postgres and env vars via `.env.local`.

---

## 8. Next Session Setup

**Session 2 — Sign Up / Sign In with Better Auth (email/password flow, protected routes)**

### Context to carry forward

- Better Auth is fully configured in `src/lib/auth.ts`. It uses the `emailAndPassword` plugin and a Prisma adapter pointing at the `starterdb` PostgreSQL database.
- Client hooks live in `src/lib/auth-client.ts`: `useSession()`, `signIn.email()`, `signUp.email()`, `signOut()`.
- The existing `/signin` page at `src/app/signin/page.tsx` already has a working sign-in/sign-up form — it just needs to be redesigned to match the Habit Tracker aesthetic and have proper error handling/UX.
- Route protection pattern: check `useSession()` in a client component, redirect to `/signin` with `router.push()` if no session (see `dashboard/page.tsx`).

### What Session 2 should build

1. Redesign `/signin` page — mobile-first, on-brand, with tab toggle between Sign In and Sign Up.
2. Add form validation and inline error messages (wrong password, email taken, etc.).
3. Ensure `/dashboard` (now "My Habits") properly filters habits by `session.user.id` from the API.
4. Add a redirect after successful sign-in → `/dashboard`.
5. Add a redirect after sign-out → `/`.

### Key API calls (already wired)

```ts
// Sign up
await signUp.email({ name, email, password });

// Sign in
await signIn.email({ email, password });

// Sign out
await signOut();

// Session check
const { data: session, isPending } = useSession();
// session.user.id, session.user.name, session.user.email
```

### Running the stack

```bash
cd nextjs-starter-kit
docker compose up -d
# App: http://localhost:4200
# DB viewer: http://localhost:8080
```
