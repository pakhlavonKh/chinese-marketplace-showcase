import { toHandle } from "@medusajs/framework/utils"
import type { RawMarketplaceProduct } from "../providers/types"
import type {
  NormalizedMarketplaceProduct,
  PricingConfigInput,
  TranslationStatus,
} from "../types"
import { calculateCrossBorderPrice } from "./pricing-engine"

export function normalizeMarketplaceProduct(
  raw: RawMarketplaceProduct,
  pricingConfig?: Partial<PricingConfigInput>,
  options?: {
    medusaProductId?: string | null
    medusaHandle?: string | null
    medusaVariantIdsBySku?: Record<string, string>
    translationStatus?: TranslationStatus
    translationProvider?: string | null
  }
): NormalizedMarketplaceProduct {
  const pricingBreakdown = calculateCrossBorderPrice(
    raw.originalPriceCny,
    raw.weightKg,
    pricingConfig
  )

  const variants = raw.variants.map((variant) => {
    const variantPricing = calculateCrossBorderPrice(
      variant.priceCny,
      raw.weightKg,
      pricingConfig
    )
    return {
      externalVariantId: variant.externalVariantId,
      medusaVariantId: options?.medusaVariantIdsBySku?.[variant.sku] ?? null,
      sku: variant.sku,
      labelZh: variant.labelZh,
      labelUz: variant.labelUz ?? null,
      labelRu: variant.labelRu ?? null,
      options: variant.options.map((opt) => ({
        nameZh: opt.nameZh,
        nameUz: opt.nameUz ?? null,
        nameRu: opt.nameRu ?? null,
        valueZh: opt.valueZh,
        valueUz: opt.valueUz ?? null,
        valueRu: opt.valueRu ?? null,
      })),
      priceCny: variant.priceCny,
      finalPriceUzs: variantPricing.finalPriceUzs,
      stockStatus: variant.stockStatus ?? raw.stockStatus ?? "unknown",
      stockQuantity: variant.stockQuantity ?? null,
      image: variant.image ?? null,
    }
  })

  const specifications = raw.specifications.map((spec) => ({
    keyZh: spec.keyZh,
    keyUz: spec.keyUz ?? null,
    keyRu: spec.keyRu ?? null,
    valueZh: spec.valueZh,
    valueUz: spec.valueUz ?? null,
    valueRu: spec.valueRu ?? null,
  }))

  const hasPrecomputedTranslation =
    Boolean(raw.titleUz && raw.titleRu)

  const translationStatus: TranslationStatus =
    options?.translationStatus ??
    (hasPrecomputedTranslation ? "translated" : "pending")

  return {
    id: raw.id,
    externalId: raw.externalId,
    source: raw.source,
    categorySlug: raw.categorySlug,
    medusaProductId: options?.medusaProductId ?? null,
    medusaHandle: options?.medusaHandle ?? toHandle(raw.id),
    originalTitleZh: raw.originalTitleZh,
    originalDescriptionZh: raw.originalDescriptionZh,
    titleUz: raw.titleUz ?? null,
    descriptionUz: raw.descriptionUz ?? null,
    titleRu: raw.titleRu ?? null,
    descriptionRu: raw.descriptionRu ?? null,
    images: raw.images,
    originalPriceCny: raw.originalPriceCny,
    convertedPriceUzs: pricingBreakdown.convertedPriceUzs,
    finalPriceUzs: pricingBreakdown.finalPriceUzs,
    pricingBreakdown,
    variants,
    specifications,
    stockStatus: raw.stockStatus ?? "unknown",
    weightKg: raw.weightKg,
    originalUrl: raw.originalUrl,
    translationStatus,
    translationProvider:
      options?.translationProvider ??
      (hasPrecomputedTranslation ? "mock_curated" : null),
    providerName: raw.providerName,
    isDemo: raw.isDemo,
    lastSyncedAt: raw.lastSyncedAt,
  }
}
