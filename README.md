# Team Task Manager

A complete full-stack team task manager built with Next.js 15 App Router, TypeScript, Tailwind CSS, Supabase Authentication, Prisma ORM, and PostgreSQL.

## Features

- Supabase email/password authentication
- Admin and Member role-based access
- Project create, edit API, and delete
- Task create, edit, delete, assignment, priority, due date, and status updates
- Member-only task view with status-only updates
- Dashboard analytics for task status, overdue work, and project counts
- Responsive dashboard UI with sidebar, project cards, task table, badges, and auth forms
- Vercel-ready build setup

## Tech Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Supabase Auth
- Prisma ORM
- PostgreSQL

## Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Use the Supabase pooled connection string for `DATABASE_URL` in serverless deployments and the direct connection string for `DIRECT_URL`.

## Supabase Setup

1. Create a Supabase project.
2. Open Authentication > Providers and enable Email.
3. In Authentication > URL Configuration, add:
   - Site URL: `http://localhost:3000` for local development
   - Vercel production URL after deployment
4. Copy the project URL and anon key into `.env`.
5. Copy the PostgreSQL connection strings into `DATABASE_URL` and `DIRECT_URL`.

The first user who signs up is automatically created as `ADMIN`. Later users are `MEMBER` by default.

To promote an existing user manually:

```bash
SEED_ADMIN_EMAIL="admin@example.com" npm run prisma:seed
```

Or run SQL in Supabase:

```sql
update users set role = 'ADMIN' where email = 'admin@example.com';
```

## Local Development

Install dependencies:

```bash
npm install
```

Generate Prisma client:

```bash
npm run prisma:generate
```

Create and apply the database migration:

```bash
npm run prisma:migrate -- --name init
```

Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Prisma Commands

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:studio
```

For production migrations:

```bash
npx prisma migrate deploy
```

## API Routes

- `GET /api/auth/me`
- `POST /api/auth/signout`
- `GET /api/projects`
- `POST /api/projects`
- `PATCH /api/projects/:id`
- `DELETE /api/projects/:id`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/dashboard/stats`
- `GET /api/users`

## Vercel Deployment

1. Push this project to GitHub.
2. Import the repository in Vercel.
3. Add all environment variables from `.env.example`.
4. Ensure `DATABASE_URL` uses Supabase connection pooling and `DIRECT_URL` uses the direct DB connection.
5. Run migrations against production:

```bash
npx prisma migrate deploy
```

6. Deploy. The build script runs `prisma generate && next build`.

## Folder Structure

```text
app/
  (dashboard)/
    dashboard/
    projects/
    tasks/
  api/
    auth/
    dashboard/
    projects/
    tasks/
    users/
components/
  ui/
lib/
  supabase/
prisma/
```

## Notes

- Admins can manage all projects and tasks.
- Members only see assigned tasks and can update task status.
- Authentication is handled by Supabase cookies through `@supabase/ssr`.
- Business rules are enforced in API routes, not only in the interface.
