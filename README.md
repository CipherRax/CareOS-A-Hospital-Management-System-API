# careOS — Web Frontend

Staff web application, patient portal, and public site for **careOS** (a multi-tenant hospital operations platform, Kenya-first: KES, Africa/Nairobi, M-PESA).

> This UI supports clinicians; it never replaces clinical judgement. No diagnosis/treatment suggestions or automated triage. Estimates/forecasts are labelled as estimates. Not a certified clinical or compliance product.

## Where this code lives

The frontend and the API share one GitHub repository, [`CipherRax/CareOS-A-Hospital-Management-System-API`](https://github.com/CipherRax/CareOS-A-Hospital-Management-System-API), on **two branches with no shared history**:

| Branch | Holds                | Working copy                                 |
| ------ | -------------------- | -------------------------------------------- |
| `main` | API only (NestJS)    | `../CareOS-A-Hospital-Management-System-API` |
| `web`  | Frontend only (this) | `../CareOS-Web`                              |

Work on `web`. Never push frontend code to `main`.

## Stack

- **Next.js 15 (App Router)**, React 19, TypeScript strict, `output: 'standalone'`
- **Tailwind CSS v4** semantic tokens (`@theme`), Radix/shadcn primitives re-skinned to tokens
- **TanStack Query** + TanStack Table, React Hook Form + Zod, `nuqs` URL state
- **openapi-typescript** + `openapi-fetch` (types from `openapi/careos.openapi.json`)
- `next-intl` (en + sw), `date-fns`/`date-fns-tz`, Recharts, `cmdk`, `sonner`
- Vitest + Testing Library, Playwright + `@axe-core/playwright`, MSW
- Fonts self-hosted via `@fontsource` (IBM Plex Sans/Mono, Source Serif 4)

## Running

```bash
npm ci
cp .env.example .env.local   # then adjust
npm run dev                  # http://localhost:3001 (or 3000)
```

### Against the real API (recommended)

1. Start the API (from the API repo) with Postgres + Redis configured and migrations applied (`npm run db:migrate && npm run db:seed && npm run start:prod` or `npm run start:dev`). The API listens on `http://localhost:3000/api/v1` by default.
2. Set in `.env.local`:

```bash
API_INTERNAL_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_API_BASE_PATH=/api/v1
NEXT_PUBLIC_ENABLE_MOCKS=false
```

The browser calls same-origin `/api/v1/*`; the Next server proxies to `API_INTERNAL_URL` (no CORS, tokens stay httpOnly).

### Mock/demo mode (no backend)

Set `NEXT_PUBLIC_ENABLE_MOCKS=true` (development/test only; the build refuses this in production). MSW serves typed mock handlers.

## Demo credentials (seeded API)

After `npm run db:seed` in the API repo:

- Org: `demo-org-nairobi` (Nairobi Demo Medical Centre)
- Email: `admin@nairobi-demo.careos.test`
- Password: `DemoPass123!`

**Never use demo credentials or demo data in production.** Demo/seed data is clearly marked.

## Scripts

- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` / `npm run typecheck` / `npm test`
- `npm run build:prod` — production build with mocks forced off
- `npm run test:a11y` — Playwright + axe (WCAG 2.2 AA) against the prod bundle
- `npm run gate` — lint + typecheck + test + build:prod + a11y
- `npm run api:types` — regenerate `src/api/schema.d.ts` from `openapi/careos.openapi.json`

## Security model

- Tokens never in JS-accessible storage. BFF route handlers (`/api/auth/*`, `/api/v1/*` proxy) keep refresh/access tokens in httpOnly, Secure, SameSite cookies; the client calls the same-origin proxy.
- No PHI in localStorage/sessionStorage/IndexedDB/URLs/analytics/logs. TanStack Query cache is not persisted and is cleared on logout/lock/session change.
- Inactivity lock -> sign-out; CSP + strict security headers; UI permission checks are UX only (server is authoritative).

## Accessibility & i18n

WCAG 2.2 AA target (keyboard operation, visible focus, no colour-only meaning, reduced motion, 200% zoom). English default, Swahili-ready (`next-intl`; patient-facing/public strings translated). Public site includes a text-size control and high-contrast toggle.

## Project layout

- `src/app/(staff)` — staff workspaces (reception, nursing, clinic, lab, radiology, pharmacy, billing, inpatient/emergency, admin, analytics, etc.)
- `src/app/(portal)` — patient portal (mobile-first)
- `src/app/(public)` — public site (landing, find-care, emergency help/request tracking, login)
- `src/app/(display)` — waiting-room queue display (device token, no identifiers)
- `src/app/api` — BFF auth/proxy
- `src/components/{ui,clinical,public,...}` — re-skinned primitives & clinical components
- `src/lib` — env, api/session helpers, permissions, formatting
- `openapi/` — API contract; `docs/` — design/decisions/limitations/contract gaps

## Limitations

See [`docs/limitations.md`](docs/limitations.md) and [`docs/api-contract-gaps.md`](docs/api-contract-gaps.md). This is not a certified clinical or compliance product.
