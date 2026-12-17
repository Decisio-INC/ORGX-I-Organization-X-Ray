# ORGX Platform — Technical Decision Log

- **ADR-001 (TypeScript-First Monolith):** Built with Next.js App Router + TypeScript (`node v24.15.0`) because local `python` and `docker` runtimes are unavailable and unified TS types eliminate drift between UI, API validation (`zod`), scoring engine, and canonical diagnostic schema.
- **ADR-002 (Dual Persistence: Production Supabase + Local SQLite Dev Store):** Authored full 19-table PostgreSQL + RLS migration (`supabase/migrations/0001_initial_schema.sql`) and SSR Supabase helpers, alongside a zero-config local SQLite adapter (`node:sqlite` + `scrypt` + HMAC-signed HTTP-only cookies) so Phase 1 runs end-to-end without waiting on external keys.
- **ADR-003 (Deterministic Scoring Isolation):** Separated deterministic scoring (`src/lib/scoring/engine.ts`, Methodology v1.0.0) from future LLM agent interpretation. LLM agents will never invent numeric scores.
- **ADR-004 (Epistemic Discipline):** Every finding tags `fact` vs `inference` vs `hypothesis`, tracks evidence IDs, flags structural contradictions, and displays coverage/confidence gaps.
