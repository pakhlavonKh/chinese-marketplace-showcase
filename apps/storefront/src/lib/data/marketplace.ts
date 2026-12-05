import { sdk } from "@lib/config"
import type { MarketplaceCategoryKey, MarketplaceSource } from "@lib/i18n/types"

export type MarketplaceTranslationStatus =
  | "pending"
  | "translated"
  | "manual"
  | "failed"

export type MarketplaceStockStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "unknown"

export type MarketplaceSortOption =
  | "relevance"
  | "newest"
  | "price_asc"
  | "price_desc"

export interface MarketplacePricingBreakdown {
  originalPriceCny: number
  exchangeRate: number
  convertedPriceUzs: number
  chinaDomesticShippingCny: number
  chinaDomesticShippingUzs: number
  serviceFeePercent: number
  serviceFeeUzs: number
  weightKg: number
  shippingEstimatePerKgUzs: number
  estimatedInternationalShippingUzs: number
  customsEstimatePercent: number
  estimatedCustomsUzs: number
  currencyBufferPercent: number
  currencyBufferUzs: number
  businessMarginPercent: number
  businessMarginUzs: number
  finalPriceUzs: number
  isEstimate: true
  disclaimerUz: string
  disclaimerRu: string
}

export interface MarketplaceVariantOption {
  nameZh: string
  nameUz: string | null
  nameRu: string | null
  valueZh: string
  valueUz: string | null
  valueRu: string | null
}

export interface MarketplaceVariant {
  externalVariantId: string
  medusaVariantId?: string | null
  sku: string
  labelZh: string
  labelUz: string | null
  labelRu: string | null
  options: MarketplaceVariantOption[]
  priceCny: number
  finalPriceUzs: number
  stockStatus: MarketplaceStockStatus
  stockQuantity?: number | null
  image?: string | null
}

export interface MarketplaceSpecification {
  keyZh: string
  keyUz: string | null
  keyRu: string | null
  valueZh: string
  valueUz: string | null
  valueRu: string | null
}

export interface MarketplaceProduct {
  id: string
  externalId: string
  source: MarketplaceSource
  categorySlug: MarketplaceCategoryKey
  medusaProductId?: string | null
  medusaHandle?: string | null
  originalTitleZh: string
  originalDescriptionZh: string
  titleUz: string | null
  descriptionUz: string | null
  titleRu: string | null
  descriptionRu: string | null
  images: string[]
  originalPriceCny: number
  convertedPriceUzs: number
  finalPriceUzs: number
  pricingBreakdown: MarketplacePricingBreakdown
  variants: MarketplaceVariant[]
  specifications: MarketplaceSpecification[]
  stockStatus: MarketplaceStockStatus
  weightKg: number | null
  originalUrl: string
  translationStatus: MarketplaceTranslationStatus
  translationProvider: string | null
  providerName: "mock" | "otapi" | "tmapi"
  isDemo: boolean
  lastSyncedAt: string
}

export interface MarketplaceCategory {
  slug: MarketplaceCategoryKey
  externalId?: string | null
  nameZh: string
  nameUz: string
  nameRu: string
  descriptionUz: string
  descriptionRu: string
  productCount: number
}

export interface MarketplaceSearchResponse {
  products: MarketplaceProduct[]
  total: number
  limit: number
  offset: number
  provider: "mock" | "otapi" | "tmapi"
  isDemo: boolean
  disclaimer: string
}

export interface MarketplaceSearchRequest {
  q?: string
  category?: string
  source?: string
  sort?: MarketplaceSortOption
  locale?: "uz" | "ru"
  limit?: number
  offset?: number
}

export async function searchMarketplaceProducts(
  params: MarketplaceSearchRequest
): Promise<MarketplaceSearchResponse> {
  const query: Record<string, string | number> = {}
  if (params.q?.trim()) query.q = params.q.trim()
  if (params.category && params.category !== "all") query.category = params.category
  if (params.source && params.source !== "all") query.source = params.source
  if (params.sort) query.sort = params.sort
  if (params.locale) query.locale = params.locale
  if (params.limit) query.limit = params.limit
  if (params.offset !== undefined) query.offset = params.offset

  return sdk.client.fetch<MarketplaceSearchResponse>("/store/marketplace/search", {
    method: "GET",
    query,
    cache: "no-store",
  })
}

export async function getMarketplaceProduct(
  idOrHandle: string
): Promise<MarketplaceProduct | null> {
  try {
    const res = await sdk.client.fetch<{ product: MarketplaceProduct }>(
      `/store/marketplace/products/${encodeURIComponent(idOrHandle)}`,
      {
        method: "GET",
        cache: "no-store",
      }
    )
    return res.product ?? null
  } catch {
    return null
  }
}

export async function listMarketplaceCategories(): Promise<
  MarketplaceCategory[]
> {
  try {
    const res = await sdk.client.fetch<{
      categories: MarketplaceCategory[]
    }>("/store/marketplace/categories", {
      method: "GET",
      cache: "no-store",
    })
    return res.categories ?? []
  } catch {
    return []
  }
}

export function getLocalizedProductTitle(
  product: MarketplaceProduct,
  locale: "uz" | "ru"
): string {
  if (locale === "ru") {
    return product.titleRu || product.titleUz || product.originalTitleZh
  }
  return product.titleUz || product.titleRu || product.originalTitleZh
}

export function getLocalizedProductDescription(
  product: MarketplaceProduct,
  locale: "uz" | "ru"
): string {
  if (locale === "ru") {
    return (
      product.descriptionRu ||
      product.descriptionUz ||
      product.originalDescriptionZh
    )
  }
  return (
    product.descriptionUz ||
    product.descriptionRu ||
    product.originalDescriptionZh
  )
}
