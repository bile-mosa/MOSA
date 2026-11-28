# MOSA — web foundation v0.1

This starter contains a Next.js landing page, MOSA brand styles, product specification and initial Supabase schema. It is a development foundation, **not a production-ready service**. Authentication, confirmation email/token endpoints, public profile routes, moderation, data export/deletion and security testing remain to be implemented.

## Requirements
Node.js 20.9 or newer, npm, and a code editor such as Visual Studio Code.

## Run locally
Open this folder in VS Code, then run:
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Supabase setup
1. Create a project at https://database.new.
2. Open SQL Editor and run `supabase/migrations/001_initial_schema.sql`.
3. Copy the Project URL and Publishable key from Supabase project settings.
4. Copy `.env.example` to `.env.local` and fill in both values.
5. Restart the development server.

The landing page does not yet use Supabase. Next task: implement cookie-based authentication following the official `@supabase/ssr` Next.js guide.

## Safety
- Never expose a Supabase service-role/secret key in a `NEXT_PUBLIC_` variable.
- Use separate development and production projects.
- Test owner, public visitor and confirmer permissions separately.
- Confirmation outcomes must be written by trusted server code only.
- Hash, expire and single-use confirmation tokens.
- Keep evidence private by default.
- Do not use real personal documents in a public demo.

## Before public launch
Complete trademark/name checks, privacy notice, terms, retention and deletion procedures, abuse reporting, consent for displaying confirmer names/logos, and a security review.

## Official references
Next.js: https://nextjs.org/docs/app/getting-started/installation
Supabase Next.js: https://supabase.com/docs/guides/auth/quickstarts/nextjs
Supabase SSR: https://supabase.com/docs/guides/auth/server-side
Vercel: https://vercel.com/docs/frameworks/full-stack/nextjs
