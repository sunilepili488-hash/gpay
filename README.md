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
