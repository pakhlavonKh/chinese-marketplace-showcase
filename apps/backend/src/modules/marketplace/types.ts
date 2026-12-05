export type MarketplaceSource =
  | "taobao"
  | "1688"
  | "tmall"
  | "pinduoduo"
  | "alibaba"

export type ProviderName = "mock" | "otapi" | "tmapi"

export type MarketplaceCategorySlug =
  | "electronics"
  | "clothing"
  | "shoes"
  | "home-kitchen"
  | "accessories"

export type TranslationStatus = "pending" | "translated" | "manual" | "failed"

export type StockStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "unknown"

export interface MarketplaceVariantOption {
  nameZh: string
  nameUz: string | null
  nameRu: string | null
  valueZh: string
  valueUz: string | null
  valueRu: string | null
}

export interface NormalizedMarketplaceVariant {
  externalVariantId: string
  medusaVariantId?: string | null
  sku: string
  labelZh: string
  labelUz: string | null
  labelRu: string | null
  options: MarketplaceVariantOption[]
  priceCny: number
  finalPriceUzs: number
  stockStatus: StockStatus
  stockQuantity?: number | null
  image?: string | null
}

export interface NormalizedSpecification {
  keyZh: string
  keyUz: string | null
  keyRu: string | null
  valueZh: string
  valueUz: string | null
  valueRu: string | null
}

export interface PricingConfigInput {
  cnyToUzsRate: number
  chinaDomesticShippingCny: number
  serviceFeePercent: number
  shippingEstimatePerKgUzs: number
  defaultWeightKg: number
  customsEstimatePercent: number
  currencyBufferPercent: number
  businessMarginPercent: number
}

export interface PricingBreakdown {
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

export interface NormalizedMarketplaceProduct {
  id: string
  externalId: string
  source: MarketplaceSource
  categorySlug: MarketplaceCategorySlug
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
  pricingBreakdown: PricingBreakdown
  variants: NormalizedMarketplaceVariant[]
  specifications: NormalizedSpecification[]
  stockStatus: StockStatus
  weightKg: number | null
  originalUrl: string
  translationStatus: TranslationStatus
  translationProvider: string | null
  providerName: ProviderName
  isDemo: boolean
  lastSyncedAt: string
}

export interface MarketplaceCategory {
  slug: MarketplaceCategorySlug
  externalId?: string | null
  nameZh: string
  nameUz: string
  nameRu: string
  descriptionUz: string
  descriptionRu: string
  productCount: number
}

export type MarketplaceSortOption =
  | "relevance"
  | "newest"
  | "price_asc"
  | "price_desc"

export interface MarketplaceSearchParams {
  query?: string
  category?: string
  source?: MarketplaceSource | "all"
  sort?: MarketplaceSortOption
  limit?: number
  offset?: number
  locale?: "uz" | "ru"
}

export interface MarketplaceSearchResult {
  products: NormalizedMarketplaceProduct[]
  total: number
  limit: number
  offset: number
  provider: ProviderName
  isDemo: boolean
  disclaimer: string
}

export interface MarketplaceProviderStatus {
  provider: ProviderName
  displayName: string
  configured: boolean
  mode: "demo" | "live" | "unconfigured"
  supportedPlatforms: MarketplaceSource[]
  baseUrl: string | null
  hasApiKey: boolean
  verified: boolean
  message: string
  documentationUrl: string
  pendingEndpoints: string[]
  checkedAt: string
}
