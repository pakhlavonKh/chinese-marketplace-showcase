# SilkBridge.uz — China → Uzbekistan Cross-Border Marketplace Showcase

An adapted **Medusa 2.x + Next.js 16** monorepo showcasing a cross-border e-commerce marketplace importing products from Chinese platforms (**Taobao**, **1688**, **Tmall**, **Pinduoduo**, **Alibaba**) for customers in **Uzbekistan** in **Uzbek (Latin)** and **Russian**, priced in **UZS**.

See [docs/MARKETPLACE_INTEGRATION.md](./docs/MARKETPLACE_INTEGRATION.md) for detailed architecture, pricing formulas, and OTAPI/TMAPI integration notes.

## Features

- **Bilingual Storefront (`uz` / `ru`)**: Instant switching between Uzbek (Latin) and Russian without losing the current page or shopping cart state.
- **Chinese Original + Localized Catalog**: Preserves original Chinese titles, descriptions, specs, and marketplace URLs alongside Uzbek and Russian translations.
- **Independent Provider Adapter Layer**: Common TypeScript interface (`MarketplaceProviderAdapter`) with adapters for `MockProvider` (16 curated demo items across 5 categories), `OTAPI`, and `TMAPI` (`MARKETPLACE_PROVIDER=mock`).
- **OpenAI Translation Service**: Backend-only structured JSON translation (`OPENAI_API_KEY`) with database caching, graceful fallback, and manual Admin overrides.
- **Transparent UZS Pricing Engine**: Breaks down CNY base price, conversion rate, domestic China shipping, service fee, estimated international shipping, estimated customs charges, currency buffer, and business margin with clear estimate disclaimers.
- **Medusa Cart & Simulated Checkout**: Uses native Medusa carts, Uzbekistan (`uz` / `uzs`) region setup, simulated payment (`pp_system_default`, no real charges), and demo order confirmation.
- **Medusa Admin Extension (`/app/marketplace`)**: Manage provider selection, run connection tests, tune pricing rates, sync catalog into Medusa Products, and manually edit Uzbek/Russian translations.

## Prerequisites

- **Node.js** v22.22+
- **pnpm** v10+ (`corepack pnpm` matches `"packageManager": "pnpm@10.11.1"`)
- **PostgreSQL** v15+ (via Docker Compose or local install; required for `medusa db:generate`, `db:migrate`, seeding, and running the backend)
- **Redis** (via Docker Compose or optional; Medusa falls back to in-memory fake Redis in development if `REDIS_URL` is unset)
- **Docker Desktop / Docker Engine** (recommended for starting PostgreSQL 16 and Redis 7)

## Local Setup with Docker

1. **Install dependencies**:

```bash
corepack pnpm install --frozen-lockfile
```

2. **Start PostgreSQL and Redis via Docker Compose**:

```bash
docker compose up -d --wait
```

This starts `silkbridge-postgres` (host port `5434` by default to avoid conflicts with any existing `5432` instance, configurable via `POSTGRES_PORT`) and `silkbridge-redis` (host port `6379`).

3. **Configure environment variables**:

Copy `.env.example` values into `apps/backend/.env` and `apps/storefront/.env.local` (or copy the app templates):

```bash
cp apps/backend/.env.template apps/backend/.env
cp apps/storefront/.env.template apps/storefront/.env.local
```

Ensure `DATABASE_URL` in `apps/backend/.env` matches your Docker Postgres port (`postgres://postgres:postgres@localhost:5434/medusa-dtc-starter` by default).

4. **Generate module migration, run migrations, and seed Uzbekistan marketplace data**:

```bash
cd apps/backend
corepack pnpm exec medusa db:generate marketplace
corepack pnpm exec medusa db:migrate
corepack pnpm exec medusa db:migrate:search
corepack pnpm exec medusa user -e admin@test.com -p supersecret
corepack pnpm exec medusa exec ./src/scripts/seed-marketplace.ts
```

5. **Start the Medusa backend** (`http://localhost:9000`, Admin at `http://localhost:9000/app`):

```bash
cd apps/backend
corepack pnpm run dev
```

> **Windows + Docker Desktop note:** If WinNAT / Hyper-V reserves port `9000` (`EACCES: permission denied 0.0.0.0:9000`), run `corepack pnpm exec medusa develop -p 9100` and set `NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9100` in `apps/storefront/.env.local`.

Open `http://localhost:9000/app`, sign in as `admin@test.com`, go to **Settings → Publishable API Keys**, copy the default key, and set it in `apps/storefront/.env.local`:

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
NEXT_PUBLIC_DEFAULT_REGION=uz
```

6. **Start the Next.js storefront** (`http://localhost:8000`):

```bash
cd apps/storefront
corepack pnpm run dev
```

Or run both apps from the repo root:

```bash
corepack pnpm run dev
```

## Verification & Testing

- **Backend unit tests** (pricing engine, provider adapters, translation caching & fallbacks):
  - Unix/macOS: `cd apps/backend && pnpm run test:unit`
  - Windows PowerShell: `cd apps/backend; $env:TEST_TYPE="unit"; $env:NODE_OPTIONS="--experimental-vm-modules"; corepack pnpm exec jest --runInBand --forceExit`
- **Backend lint & build**:
  - `cd apps/backend && corepack pnpm run lint && corepack pnpm run build`
- **Storefront typecheck & build**:
  - `cd apps/storefront && corepack pnpm exec tsc --noEmit && corepack pnpm run build`

## Demo Data & API Credentials Notice

- Demo catalog items (`MARKETPLACE_PROVIDER=mock`) are explicitly flagged `isDemo: true` and are **not** retrieved from a live Chinese API.
- `OTAPI` and `TMAPI` adapters implement documented request structures from [apidoc.otapi.net](https://apidoc.otapi.net/) and [tmapi.top/docs/start](https://tmapi.top/docs/start) and report `"unconfigured"` cleanly until live credentials (`OTAPI_BASE_URL`/`OTAPI_API_KEY` or `TMAPI_BASE_URL`/`TMAPI_API_KEY`) are provided.
