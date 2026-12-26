# Pay

A UPI-style payments app interface. No real money moves. Built with [TanStack Start](https://tanstack.com/start) (React 19, plain JavaScript), Tailwind CSS and the [Nitro](https://nitro.build) (deploys to Vercel).

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Structure

- `src/routes/` – one page per file (file-based routing). `src/routeTree.gen.ts` is generated on every dev/build run; do not edit it.
- `src/components/` – UI, split by screen (`home`, `money`, `pay`, `receipt`, `settings`, `you`, ...). `ui/` holds the shared primitives.
- `src/lib/demo/` – app data, store, layout defaults and customization state.

## Deploy to Vercel

Push the project to GitHub, import the repo in Vercel and deploy. Build command `npm run build`; the framework preset is detected automatically.


## Supabase backend setup

1. Install dependencies with `npm install`.
2. The supplied `.env.local` contains this project's Supabase URL and public publishable key. Keep secret/service-role keys out of the frontend.
3. Open Supabase Dashboard -> SQL Editor and run `SUPABASE_SETUP.sql` once.
4. Run `npm run dev` or deploy the project. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as deployment environment variables.

The app state (balance, contacts, messages and transactions) is stored as one shared JSON document in `public.app_state`. Updates are pushed to Supabase and synchronized through Realtime, with a 5-second polling fallback. This is a shared demo database, not a secure multi-user banking system. Anyone with access to the public app can read and modify this demo state. Do not store real payment credentials or financial records. Customization preferences remain browser-local in this version.
