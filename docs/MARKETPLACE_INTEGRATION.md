# China → Uzbekistan Cross-Border Marketplace Architecture

## Overview

This repository adapts the Medusa DTC Starter (`@medusajs/medusa` 2.23.2 + Next.js 16 storefront) into a cross-border marketplace showcase (**SilkBridge.uz**) connecting Chinese e-commerce platforms (**Taobao**, **1688**, **Tmall**, **Pinduoduo**, **Alibaba**) to shoppers in **Uzbekistan** with **Uzbek (Latin)** and **Russian** localization and **UZS** pricing.

---

## 1. Independent Provider Architecture (`apps/backend/src/modules/marketplace/`)

Storefront components never communicate directly with external Chinese APIs. All provider adapters live behind a common TypeScript interface:

- **Interface**: `apps/backend/src/modules/marketplace/providers/types.ts` (`MarketplaceProviderAdapter`)
  - `searchProducts(params, context)`
  - `getProductDetails(externalId, source, context)`
  - `getCategories()`
  - `getProviderStatus()`
- **Provider Registry**: `apps/backend/src/modules/marketplace/providers/registry.ts`
  - Selected via `MARKETPLACE_PROVIDER=mock|otapi|tmapi` or changed dynamically in Medusa Admin (`/app/marketplace`).

### Providers & Credential Verification Status

| Provider | Adapter File | Documentation | Status Without Credentials | Endpoints Requiring Live Credential / Schema Verification |
| :--- | :--- | :--- | :--- | :--- |
| **MockProvider** | `providers/mock-provider.ts` | Internal demo dataset | Active (`demo` mode) | None — serves 16 curated demo items marked `isDemo: true`. Never claimed as live Chinese API data. |
| **OTAPI** | `providers/otapi-provider.ts` | [apidoc.otapi.net](https://apidoc.otapi.net/) | Reports `unconfigured` honestly | `SearchItemsFrame`, `BatchGetItemFullInfo`, `GetCategoryInfoList` (`OTAPI_BASE_URL`, `OTAPI_API_KEY` / `instanceKey`). |
| **TMAPI** | `providers/tmapi-provider.ts` | [tmapi.top/docs/start](https://tmapi.top/docs/start) | Reports `unconfigured` honestly | `GET /taobao/item_detail`, `POST /taobao/item_detail_by_url`, `GET /1688/item_detail` (`apikey` header), plus plan-specific 1688/Pinduoduo/Alibaba search & category paths. |

> [!NOTE]
> Live response parsing for OTAPI and TMAPI is intentionally not invented without real account credentials. Once credentials are supplied in `apps/backend/.env`, map the verified response payload nodes in `otapi-provider.ts` / `tmapi-provider.ts`.

---

## 2. Normalized Product Model & Database Tables

Defined in `apps/backend/src/modules/marketplace/models/`:

- `marketplace_product` (`models/marketplace-product.ts`):
  - Internal `id`, `external_id`, `source` (`taobao`, `1688`, `tmall`, `pinduoduo`, `alibaba`)
  - Linked Medusa IDs (`medusa_product_id`, `medusa_handle`)
  - Preserved Chinese originals (`original_title_zh`, `original_description_zh`)
  - Localized copies (`title_uz`, `description_uz`, `title_ru`, `description_ru`)
  - `images`, `variants`, `specifications`, `stock_status`, `weight_kg`, `original_url`
  - Pricing snapshot (`original_price_cny`, `converted_price_uzs`, `final_price_uzs`, `pricing_breakdown`)
  - Translation metadata (`translation_status`, `translation_provider`)
  - Demo provenance (`is_demo`, `provider_name`, `last_synced_at`)
- `marketplace_config` (`models/marketplace-config.ts`):
  - Active provider selection and configurable pricing parameters
- `translation_cache` (`models/translation-cache.ts`):
  - SHA-256 keyed cache storing Uzbek/Russian translations and `is_manual_override` flags

---

## 3. OpenAI Translation Service (`services/translation-service.ts`)

- Backend-only (`OPENAI_API_KEY` is never exposed to the browser).
- Requests structured JSON output translating product titles, descriptions, specifications, and variant labels from `zh-CN` into **Uzbek (Latin)** and **Russian** while preserving brand names, SKU IDs, model numbers, and numerical units.
- Caches results in `translation_cache` + in-memory map so pages never translate on every page load.
- Falls back gracefully (`pending` / `failed`) when `OPENAI_API_KEY` is absent or rate-limited.
- Manual corrections saved from Medusa Admin (`/app/marketplace`) set `translation_status = "manual"` and are preserved across catalog re-syncs.

---

## 4. Pricing Engine (`services/pricing-engine.ts`)

```text
Final price (UZS) =
  (CNY product price * exchange rate)
  + (China domestic shipping CNY * exchange rate)
  + service fee (% of converted base)
  + (weight kg * shipping estimate per kg UZS)
  + estimated customs charges (% of converted base)
  + currency buffer (% of converted base)
  + business margin (% of landed subtotal)
```

All international shipping and customs charges are explicitly marked `isEstimate: true` with Uzbek and Russian disclaimers clarifying they are configurable showcase estimates, not legally confirmed customs tariffs.

---

## 5. Backend API Routes

- Storefront (`/store/*`, requires `x-publishable-api-key`):
  - `GET /store/marketplace/search` (`q`, `category`, `source`, `sort`, `limit`, `offset`, `locale`)
  - `GET /store/marketplace/products/:id`
  - `GET /store/marketplace/categories`
- Admin (`/admin/*`, requires Medusa Admin authentication):
  - `GET /admin/marketplace/providers`
  - `PUT /admin/marketplace/providers`
  - `POST /admin/marketplace/providers/test`
  - `GET /admin/marketplace/products`
  - `POST /admin/marketplace/products/sync`
  - `POST /admin/marketplace/products/:id/translate`
