# Next.js Fullstack Starter Kit

**Next.js 16 · TypeScript · Prisma 7 · Better Auth · PostgreSQL 17 · Tailwind 4**

One folder. One command. A complete fullstack app with authentication, database, and a visual DB browser.

---

## Prerequisites

You need **one thing** installed:

- **Docker Desktop** — [download here](https://www.docker.com/products/docker-desktop/)

That's it. Docker handles everything else (Node.js, PostgreSQL, etc.)

---

## Setup (3 steps)

### 1. Copy this folder

Put `nextjs-starter-kit` wherever you work on your machine.

### 2. Start everything

Open a terminal, navigate into the folder, and run:

```bash
docker compose up --build
```

First run takes 3–5 minutes (downloading images, installing packages, setting up the database). Wait until you see `Ready` in the logs.

### 3. Open your browser

| What | URL | Description |
|------|-----|-------------|
| **Your app** | http://localhost:4200 | The Hello World app |
| **DB viewer** | http://localhost:8080 | Adminer — see your database tables |

---

## First thing to do

1. Open http://localhost:4200
2. Click **Sign in** → then **Sign up** → create an account (any email/password, it's all local)
3. You'll land on the **Dashboard** showing data from your PostgreSQL database
4. Open http://localhost:8080 to browse the database visually

**Adminer login details:**

| Field | Value |
|-------|-------|
| System | PostgreSQL |
| Server | db |
| Username | devuser |
| Password | devpass123 |
| Database | starterdb |

---

## What's in the box

```
nextjs-starter-kit/
├── docker-compose.yml         ← runs everything
├── .env                       ← passwords & config
├── Dockerfile                 ← builds the Next.js app
├── entrypoint.sh              ← auto-migrates DB on startup
├── package.json               ← dependencies
├── prisma/
│   ├── schema.prisma          ← your database tables (edit this!)
│   └── seed.ts                ← sample data loaded on first run
└── src/
    ├── app/
    │   ├── page.tsx            ← public home page
    │   ├── signin/page.tsx     ← sign-in / sign-up
    │   ├── dashboard/page.tsx  ← protected page (login required)
    │   ├── api/auth/[...all]/  ← authentication API
    │   └── api/ideas/          ← example API route
    ├── lib/
    │   ├── auth.ts             ← auth server config
    │   ├── auth-client.ts      ← auth client hooks
    │   └── prisma.ts           ← database client
    └── components/
        └── Navbar.tsx          ← navigation bar
```

---

## Developing

**Frontend hot reload:** Edit any file in `src/` → save → browser updates instantly.

**Add a database table:**
1. Edit `prisma/schema.prisma` — add your model
2. Run `docker compose exec app npx prisma db push`
3. The table appears immediately in Adminer

**Reset everything (clean slate):**
```bash
docker compose down -v
docker compose up --build
```

**Use with a coding agent:** Point your agent (Claude Code, Cursor, etc.) at this folder. It can:
- Edit `src/` files for instant hot-reload
- Modify `prisma/schema.prisma` to add tables
- Create new pages in `src/app/`
- Add API routes in `src/app/api/`

---

## Architecture: Public vs Private

| Zone | How it works |
|------|-------------|
| **Public pages** | Any page in `src/app/` is public by default |
| **Protected pages** | Use `useSession()` hook + redirect if not logged in (see `dashboard/page.tsx`) |
| **Public API** | API routes in `src/app/api/` are public by default |
| **Protected API** | Check session in route handler using Better Auth |

---

## Connect to DB directly

Use any PostgreSQL client (pgAdmin, DBeaver, TablePlus, `psql`):

| Setting | Value |
|---------|-------|
| Host | localhost |
| Port | 5432 |
| Database | starterdb |
| User | devuser |
| Password | devpass123 |

---

## Stop everything

```bash
docker compose down        # stops containers, keeps your data
docker compose down -v     # stops + deletes database (clean slate)
```

---

## ⚠️ Safety notes

- **Adminer** is bound to `127.0.0.1` only — it won't be accessible from the internet, even if you run Docker on a server.
- **Never deploy this Docker setup to production.** For production, deploy the Next.js app to Vercel/Netlify and use a managed database (Neon, Supabase, Vercel Postgres).
- **Change the secrets** in `.env` before sharing your project with anyone.
