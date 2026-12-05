import { toHandle } from "@medusajs/framework/utils"
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "../data/mock-products"
import { normalizeMarketplaceProduct } from "../services/normalizer"
import { getEnvPricingConfig } from "../services/pricing-engine"
import type {
  MarketplaceCategory,
  MarketplaceProviderStatus,
  MarketplaceSearchParams,
  MarketplaceSearchResult,
  MarketplaceSource,
  NormalizedMarketplaceProduct,
} from "../types"
import type {
  MarketplaceProviderAdapter,
  MarketplaceProviderContext,
} from "./types"

export const MOCK_DEMO_DISCLAIMER =
  "Demo showcase dataset (MARKETPLACE_PROVIDER=mock). Sample products do not come from a live Chinese marketplace API."

export class MockProviderAdapter implements MarketplaceProviderAdapter {
  public readonly name = "mock" as const

  public async getProviderStatus(): Promise<MarketplaceProviderStatus> {
    return {
      provider: "mock",
      displayName: "Mock Showcase Provider (Demo Data)",
      configured: true,
      mode: "demo",
      supportedPlatforms: [
        "taobao",
        "1688",
        "tmall",
        "pinduoduo",
        "alibaba",
      ],
      baseUrl: null,
      hasApiKey: false,
      verified: true,
      message:
        "Serving 16 curated demo products across Taobao, 1688, Tmall, Pinduoduo, and Alibaba. Marked internally as demo data.",
      documentationUrl: "https://apidoc.otapi.net/",
      pendingEndpoints: [],
      checkedAt: new Date().toISOString(),
    }
  }

  public async searchProducts(
    params: MarketplaceSearchParams,
    context?: MarketplaceProviderContext
  ): Promise<MarketplaceSearchResult> {
    const pricingConfig = context?.pricingConfig ?? getEnvPricingConfig()
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100)
    const offset = Math.max(params.offset ?? 0, 0)
    const query = (params.query ?? "").trim().toLowerCase()
    const category =
      params.category && params.category !== "all"
        ? params.category.trim().toLowerCase()
        : undefined
    const source =
      params.source && params.source !== "all" ? params.source : undefined

    let normalized = MOCK_PRODUCTS.map((raw) =>
      normalizeMarketplaceProduct(raw, pricingConfig)
    )

    if (category) {
      normalized = normalized.filter((item) => item.categorySlug === category)
    }

    if (source) {
      normalized = normalized.filter((item) => item.source === source)
    }

    if (query) {
      normalized = normalized.filter((item) => {
        const haystack = [
          item.originalTitleZh,
          item.originalDescriptionZh,
          item.titleUz ?? "",
          item.descriptionUz ?? "",
          item.titleRu ?? "",
          item.descriptionRu ?? "",
          item.source,
          item.categorySlug,
          ...item.specifications.flatMap((s) => [
            s.valueZh,
            s.valueUz ?? "",
            s.valueRu ?? "",
          ]),
        ]
          .join(" ")
          .toLowerCase()
        return haystack.includes(query)
      })
    }

    const sort = params.sort ?? "relevance"
    if (sort === "price_asc") {
      normalized.sort((a, b) => a.finalPriceUzs - b.finalPriceUzs)
    } else if (sort === "price_desc") {
      normalized.sort((a, b) => b.finalPriceUzs - a.finalPriceUzs)
    } else if (sort === "newest") {
      normalized.sort((a, b) =>
        b.lastSyncedAt.localeCompare(a.lastSyncedAt)
      )
    }

    const total = normalized.length
    const paged = normalized.slice(offset, offset + limit)

    return {
      products: paged,
      total,
      limit,
      offset,
      provider: "mock",
      isDemo: true,
      disclaimer: MOCK_DEMO_DISCLAIMER,
    }
  }

  public async getProductDetails(
    externalId: string,
    source?: MarketplaceSource,
    context?: MarketplaceProviderContext
  ): Promise<NormalizedMarketplaceProduct | null> {
    const pricingConfig = context?.pricingConfig ?? getEnvPricingConfig()
    const match = MOCK_PRODUCTS.find((item) => {
      const idMatches =
        item.id === externalId ||
        item.externalId === externalId ||
        toHandle(item.id) === externalId
      if (!idMatches) {
        return false
      }
      return source ? item.source === source : true
    })

    if (!match) {
      return null
    }

    return normalizeMarketplaceProduct(match, pricingConfig)
  }

  public async getCategories(): Promise<MarketplaceCategory[]> {
    return MOCK_CATEGORIES.map((category) => ({
      ...category,
      productCount: MOCK_PRODUCTS.filter(
        (item) => item.categorySlug === category.slug
      ).length,
    }))
  }
}
