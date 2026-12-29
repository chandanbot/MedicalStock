# MedicalStock

A responsive public website starter for an individual medical store, built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Current repository
- Public pharmacy homepage with demo content.
- Responsive styling and medicine directory preview.
- Supabase browser/server client helpers.
- Initial PostgreSQL schema with Row Level Security policies in `supabase/migrations/0001_initial_schema.sql`.

## Local setup
1. Install Node.js 20.9 or newer.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL and public anon/publishable key.
5. Run `npm run dev` and open http://localhost:3000.

## Supabase setup
Open your Supabase project's SQL Editor and run the migration file. Configure Auth providers and password reset redirect URLs in Supabase Auth settings.

## Important safety notes
The homepage currently uses demo pharmacy content. Replace it with verified store, licence and pharmacist information before publishing. The initial schema keeps licence records owner-only under RLS; have the applicable requirements checked before displaying legal details. Medicine availability is indicative and must be confirmed with the pharmacy. Never expose a Supabase service-role key in browser code or public environment variables.

## Status
This is an initial scaffold, not yet a complete production-ready pharmacy management system. Authentication UI, owner dashboard, medicine CRUD, QR publishing and stock update workflows are subsequent implementation tasks.
