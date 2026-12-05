import type {
  MarketplaceCategory,
  MarketplaceProviderStatus,
  MarketplaceSearchParams,
  MarketplaceSearchResult,
  MarketplaceSource,
  NormalizedMarketplaceProduct,
  PricingConfigInput,
  ProviderName,
} from "../types"

export interface RawProviderVariant {
  externalVariantId: string
  sku: string
  labelZh: string
  labelUz?: string | null
  labelRu?: string | null
  options: {
    nameZh: string
    nameUz?: string | null
    nameRu?: string | null
    valueZh: string
    valueUz?: string | null
    valueRu?: string | null
  }[]
  priceCny: number
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock" | "unknown"
  stockQuantity?: number | null
  image?: string | null
}

export interface RawProviderSpecification {
  keyZh: string
  keyUz?: string | null
  keyRu?: string | null
  valueZh: string
  valueUz?: string | null
  valueRu?: string | null
}

export interface RawMarketplaceProduct {
  id: string
  externalId: string
  source: MarketplaceSource
  categorySlug:
    | "electronics"
    | "clothing"
    | "shoes"
    | "home-kitchen"
    | "accessories"
  originalTitleZh: string
  originalDescriptionZh: string
  titleUz?: string | null
  descriptionUz?: string | null
  titleRu?: string | null
  descriptionRu?: string | null
  images: string[]
  originalPriceCny: number
  weightKg: number | null
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock" | "unknown"
  originalUrl: string
  variants: RawProviderVariant[]
  specifications: RawProviderSpecification[]
  isDemo: boolean
  providerName: ProviderName
  lastSyncedAt: string
}

export interface MarketplaceProviderContext {
  pricingConfig: PricingConfigInput
}

export interface MarketplaceProviderAdapter {
  readonly name: ProviderName

  searchProducts(
    params: MarketplaceSearchParams,
    context?: MarketplaceProviderContext
  ): Promise<MarketplaceSearchResult>

  getProductDetails(
    externalId: string,
    source?: MarketplaceSource,
    context?: MarketplaceProviderContext
  ): Promise<NormalizedMarketplaceProduct | null>

  getCategories(): Promise<MarketplaceCategory[]>

  getProviderStatus(): Promise<MarketplaceProviderStatus>
}
