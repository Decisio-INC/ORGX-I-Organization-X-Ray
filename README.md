# ORGX — Organization X-Ray Platform

**Organizational Intelligence as a Service**  
*"See what's broken. Design what comes next."*

## Quick Start (Local Development)

```bash
npm install
npm test
npm run build
npm run dev
```

Open `http://localhost:3000`.

By default, local development persists all users, organizations, assessments, answers, diagnostics, and audit logs to `data/orgx-dev.sqlite` (using Node 24's built-in `node:sqlite`) with `scrypt` password hashing and HMAC-SHA256 signed HTTP-only session cookies.

## Production Supabase Setup

1. Create a Supabase project and run `supabase/migrations/0001_initial_schema.sql`.
2. Copy `.env.example` to `.env.local` and supply `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ORGX_SESSION_SECRET`.
