import { MedusaError, MedusaService, toHandle } from "@medusajs/framework/utils"
import { MOCK_CATEGORIES } from "./data/mock-products"
import MarketplaceConfig from "./models/marketplace-config"
import MarketplaceProduct from "./models/marketplace-product"
import TranslationCache from "./models/translation-cache"
import {
  createMarketplaceProvider,
  getEnvMarketplaceProvider,
  listAllProviderAdapters,
  normalizeProviderName,
} from "./providers/registry"
import { calculateCrossBorderPrice, getEnvPricingConfig } from "./services/pricing-engine"
import {
  MarketplaceTranslationService,
  type TranslationCacheAdapter,
} from "./services/translation-service"
import type {
  MarketplaceCategory,
  MarketplaceCategorySlug,
  MarketplaceProviderStatus,
  MarketplaceSearchParams,
  MarketplaceSearchResult,
  MarketplaceSource,
  NormalizedMarketplaceProduct,
  NormalizedMarketplaceVariant,
  NormalizedSpecification,
  PricingConfigInput,
  ProviderName,
  StockStatus,
  TranslationStatus,
} from "./types"

type ConfigRecord = {
  id: string
  key: string
  active_provider: ProviderName
  cny_to_uzs_rate: number
  china_domestic_shipping_cny: number
  service_fee_percent: number
  shipping_estimate_per_kg_uzs: number
  default_weight_kg: number
  customs_estimate_percent: number
  currency_buffer_percent: number
  business_margin_percent: number
  auto_translate_enabled: boolean
}

type ProductRecord = {
  id: string
  external_id: string
  source: MarketplaceSource
  category_slug: string
  medusa_product_id: string | null
  medusa_handle: string | null
  original_title_zh: string
  original_description_zh: string
  title_uz: string | null
  description_uz: string | null
  title_ru: string | null
  description_ru: string | null
  images: string[] | unknown
  original_price_cny: number
  converted_price_uzs: number
  final_price_uzs: number
  pricing_breakdown: unknown
  variants: NormalizedMarketplaceVariant[] | unknown
  specifications: NormalizedSpecification[] | unknown
  stock_status: string
  weight_kg: number | null
  original_url: string
  translation_status: TranslationStatus
  translation_provider: string | null
  provider_name: string
  is_demo: boolean
  last_synced_at: Date | string | null
}

function configRecordToPricingInput(record: ConfigRecord): PricingConfigInput {
  return {
    cnyToUzsRate: record.cny_to_uzs_rate,
    chinaDomesticShippingCny: record.china_domestic_shipping_cny,
    serviceFeePercent: record.service_fee_percent,
    shippingEstimatePerKgUzs: record.shipping_estimate_per_kg_uzs,
    defaultWeightKg: record.default_weight_kg,
    customsEstimatePercent: record.customs_estimate_percent,
    currencyBufferPercent: record.currency_buffer_percent,
    businessMarginPercent: record.business_margin_percent,
  }
}

function mapProductRecordToNormalized(
  row: ProductRecord,
  pricingConfig: PricingConfigInput
): NormalizedMarketplaceProduct {
  const pricingBreakdown = calculateCrossBorderPrice(
    row.original_price_cny,
    row.weight_kg,
    pricingConfig
  )

  const rawVariants = Array.isArray(row.variants)
    ? (row.variants as NormalizedMarketplaceVariant[])
    : []
  const variants = rawVariants.map((v) => {
    const vPrice = calculateCrossBorderPrice(
      v.priceCny,
      row.weight_kg,
      pricingConfig
    )
    return {
      ...v,
      finalPriceUzs: vPrice.finalPriceUzs,
    }
  })

  const specifications = Array.isArray(row.specifications)
    ? (row.specifications as NormalizedSpecification[])
    : []
  const images = Array.isArray(row.images) ? (row.images as string[]) : []

  return {
    id: row.id,
    externalId: row.external_id,
    source: row.source,
    categorySlug: (row.category_slug || "electronics") as MarketplaceCategorySlug,
    medusaProductId: row.medusa_product_id,
    medusaHandle: row.medusa_handle,
    originalTitleZh: row.original_title_zh,
    originalDescriptionZh: row.original_description_zh,
    titleUz: row.title_uz,
    descriptionUz: row.description_uz,
    titleRu: row.title_ru,
    descriptionRu: row.description_ru,
    images,
    originalPriceCny: row.original_price_cny,
    convertedPriceUzs: pricingBreakdown.convertedPriceUzs,
    finalPriceUzs: pricingBreakdown.finalPriceUzs,
    pricingBreakdown,
    variants,
    specifications,
    stockStatus: (row.stock_status || "unknown") as StockStatus,
    weightKg: row.weight_kg,
    originalUrl: row.original_url,
    translationStatus: row.translation_status,
    translationProvider: row.translation_provider,
    providerName: normalizeProviderName(row.provider_name),
    isDemo: row.is_demo,
    lastSyncedAt: row.last_synced_at
      ? new Date(row.last_synced_at).toISOString()
      : new Date().toISOString(),
  }
}

class MarketplaceModuleService extends MedusaService({
  MarketplaceProduct,
  MarketplaceConfig,
  TranslationCache,
}) {
  public async getOrCreateConfig(): Promise<ConfigRecord> {
    const existing = await this.listMarketplaceConfigs({ key: "default" })
    if (existing.length > 0) {
      return existing[0] as unknown as ConfigRecord
    }

    const envPricing = getEnvPricingConfig()
    const envProvider = getEnvMarketplaceProvider()

    const created = await this.createMarketplaceConfigs({
      key: "default",
      active_provider: envProvider,
      cny_to_uzs_rate: envPricing.cnyToUzsRate,
      china_domestic_shipping_cny: envPricing.chinaDomesticShippingCny,
      service_fee_percent: envPricing.serviceFeePercent,
      shipping_estimate_per_kg_uzs: envPricing.shippingEstimatePerKgUzs,
      default_weight_kg: envPricing.defaultWeightKg,
      customs_estimate_percent: envPricing.customsEstimatePercent,
      currency_buffer_percent: envPricing.currencyBufferPercent,
      business_margin_percent: envPricing.businessMarginPercent,
      auto_translate_enabled: true,
    })

    return created as unknown as ConfigRecord
  }

  public async updateMarketplaceSettings(input: {
    active_provider?: ProviderName
    cny_to_uzs_rate?: number
    china_domestic_shipping_cny?: number
    service_fee_percent?: number
    shipping_estimate_per_kg_uzs?: number
    default_weight_kg?: number
    customs_estimate_percent?: number
    currency_buffer_percent?: number
    business_margin_percent?: number
    auto_translate_enabled?: boolean
  }): Promise<ConfigRecord> {
    const current = await this.getOrCreateConfig()
    const updated = await this.updateMarketplaceConfigs({
      id: current.id,
      ...(input.active_provider !== undefined
        ? { active_provider: normalizeProviderName(input.active_provider) }
        : {}),
      ...(input.cny_to_uzs_rate !== undefined
        ? { cny_to_uzs_rate: input.cny_to_uzs_rate }
        : {}),
      ...(input.china_domestic_shipping_cny !== undefined
        ? { china_domestic_shipping_cny: input.china_domestic_shipping_cny }
        : {}),
      ...(input.service_fee_percent !== undefined
        ? { service_fee_percent: input.service_fee_percent }
        : {}),
      ...(input.shipping_estimate_per_kg_uzs !== undefined
        ? { shipping_estimate_per_kg_uzs: input.shipping_estimate_per_kg_uzs }
        : {}),
      ...(input.default_weight_kg !== undefined
        ? { default_weight_kg: input.default_weight_kg }
        : {}),
      ...(input.customs_estimate_percent !== undefined
        ? { customs_estimate_percent: input.customs_estimate_percent }
        : {}),
      ...(input.currency_buffer_percent !== undefined
        ? { currency_buffer_percent: input.currency_buffer_percent }
        : {}),
      ...(input.business_margin_percent !== undefined
        ? { business_margin_percent: input.business_margin_percent }
        : {}),
      ...(input.auto_translate_enabled !== undefined
        ? { auto_translate_enabled: input.auto_translate_enabled }
        : {}),
    })

    return updated as unknown as ConfigRecord
  }

  public async getProviderOverview(): Promise<{
    config: ConfigRecord
    activeProvider: ProviderName
    openaiConfigured: boolean
    providers: MarketplaceProviderStatus[]
  }> {
    const config = await this.getOrCreateConfig()
    const adapters = listAllProviderAdapters()
    const statuses = await Promise.all([
      adapters.mock.getProviderStatus(),
      adapters.otapi.getProviderStatus(false),
      adapters.tmapi.getProviderStatus(false),
    ])

    const translator = new MarketplaceTranslationService()

    return {
      config,
      activeProvider: config.active_provider,
      openaiConfigured: translator.isConfigured(),
      providers: statuses,
    }
  }

  public async testProviderConnection(
    provider?: ProviderName
  ): Promise<MarketplaceProviderStatus> {
    const config = await this.getOrCreateConfig()
    const target = normalizeProviderName(provider ?? config.active_provider)
    const adapters = listAllProviderAdapters()

    if (target === "otapi") {
      return await adapters.otapi.getProviderStatus(true)
    }
    if (target === "tmapi") {
      return await adapters.tmapi.getProviderStatus(true)
    }
    return await adapters.mock.getProviderStatus()
  }

  public async listSyncedMarketplaceProducts(): Promise<
    NormalizedMarketplaceProduct[]
  > {
    const config = await this.getOrCreateConfig()
    const pricingConfig = configRecordToPricingInput(config)
    const rows = (await this.listMarketplaceProducts(
      {},
      { take: 250 }
    )) as unknown as ProductRecord[]

    return rows.map((row) => mapProductRecordToNormalized(row, pricingConfig))
  }

  public async searchCatalog(
    params: MarketplaceSearchParams
  ): Promise<MarketplaceSearchResult> {
    const config = await this.getOrCreateConfig()
    const pricingConfig = configRecordToPricingInput(config)
    const providerName = config.active_provider
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100)
    const offset = Math.max(params.offset ?? 0, 0)

    const persistedRows = (await this.listMarketplaceProducts(
      {},
      { take: 250 }
    )) as unknown as ProductRecord[]

    if (persistedRows.length > 0 && providerName === "mock") {
      let items = persistedRows.map((row) =>
        mapProductRecordToNormalized(row, pricingConfig)
      )

      const category =
        params.category && params.category !== "all"
          ? params.category.trim().toLowerCase()
          : undefined
      const source =
        params.source && params.source !== "all" ? params.source : undefined
      const query = (params.query ?? "").trim().toLowerCase()

      if (category) {
        items = items.filter((item) => item.categorySlug === category)
      }

      if (source) {
        items = items.filter((item) => item.source === source)
      }

      if (query) {
        items = items.filter((item) => {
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
        items.sort((a, b) => a.finalPriceUzs - b.finalPriceUzs)
      } else if (sort === "price_desc") {
        items.sort((a, b) => b.finalPriceUzs - a.finalPriceUzs)
      } else if (sort === "newest") {
        items.sort((a, b) => b.lastSyncedAt.localeCompare(a.lastSyncedAt))
      }

      const total = items.length
      return {
        products: items.slice(offset, offset + limit),
        total,
        limit,
        offset,
        provider: providerName,
        isDemo: items.some((i) => i.isDemo),
        disclaimer:
          "Catalog served from synced demo marketplace products (MARKETPLACE_PROVIDER=mock).",
      }
    }

    const adapter = createMarketplaceProvider(providerName)
    return await adapter.searchProducts(params, { pricingConfig })
  }

  public async getCatalogProduct(
    idOrHandle: string
  ): Promise<NormalizedMarketplaceProduct | null> {
    const config = await this.getOrCreateConfig()
    const pricingConfig = configRecordToPricingInput(config)

    const allRows = (await this.listMarketplaceProducts(
      {},
      { take: 250 }
    )) as unknown as ProductRecord[]

    const matched = allRows.find(
      (row) =>
        row.id === idOrHandle ||
        row.external_id === idOrHandle ||
        row.medusa_product_id === idOrHandle ||
        row.medusa_handle === idOrHandle
    )

    if (matched) {
      return mapProductRecordToNormalized(matched, pricingConfig)
    }

    if (config.active_provider === "mock") {
      const adapter = createMarketplaceProvider("mock")
      return await adapter.getProductDetails(idOrHandle, undefined, {
        pricingConfig,
      })
    }

    return null
  }

  public async getCatalogCategories(): Promise<MarketplaceCategory[]> {
    const config = await this.getOrCreateConfig()
    const persisted = (await this.listMarketplaceProducts(
      {},
      { take: 250 }
    )) as unknown as ProductRecord[]

    if (persisted.length > 0 && config.active_provider === "mock") {
      return MOCK_CATEGORIES.map((category) => ({
        ...category,
        productCount: persisted.filter(
          (row) => row.category_slug === category.slug
        ).length,
      }))
    }

    const adapter = createMarketplaceProvider(config.active_provider)
    return await adapter.getCategories()
  }

  public async upsertNormalizedProduct(
    product: NormalizedMarketplaceProduct
  ): Promise<NormalizedMarketplaceProduct> {
    const config = await this.getOrCreateConfig()
    const pricingConfig = configRecordToPricingInput(config)

    const existing = (await this.listMarketplaceProducts({
      external_id: product.externalId,
      source: product.source,
    })) as unknown as ProductRecord[]

    const payload = {
      external_id: product.externalId,
      source: product.source,
      category_slug: product.categorySlug,
      medusa_product_id: product.medusaProductId ?? null,
      medusa_handle: product.medusaHandle ?? toHandle(product.id),
      original_title_zh: product.originalTitleZh,
      original_description_zh: product.originalDescriptionZh,
      title_uz: product.titleUz,
      description_uz: product.descriptionUz,
      title_ru: product.titleRu,
      description_ru: product.descriptionRu,
      images: product.images,
      original_price_cny: product.originalPriceCny,
      converted_price_uzs: product.convertedPriceUzs,
      final_price_uzs: product.finalPriceUzs,
      pricing_breakdown: product.pricingBreakdown,
      variants: product.variants,
      specifications: product.specifications,
      stock_status: product.stockStatus,
      weight_kg: product.weightKg,
      original_url: product.originalUrl,
      translation_status: product.translationStatus,
      translation_provider: product.translationProvider,
      provider_name: product.providerName,
      is_demo: product.isDemo,
      last_synced_at: new Date(),
    }

    if (existing.length > 0) {
      const current = existing[0]
      // Preserve manual translation edits on re-sync
      const keepManual = current.translation_status === "manual"
      const updated = (await this.updateMarketplaceProducts({
        id: current.id,
        ...payload,
        ...(keepManual
          ? {
              title_uz: current.title_uz,
              description_uz: current.description_uz,
              title_ru: current.title_ru,
              description_ru: current.description_ru,
              translation_status: "manual" as const,
              translation_provider: current.translation_provider,
            }
          : {}),
      })) as unknown as ProductRecord

      return mapProductRecordToNormalized(updated, pricingConfig)
    }

    const created = (await this.createMarketplaceProducts(
      payload
    )) as unknown as ProductRecord
    return mapProductRecordToNormalized(created, pricingConfig)
  }

  public async translateOrUpdateProduct(
    productId: string,
    input: {
      mode: "openai" | "manual"
      titleUz?: string
      descriptionUz?: string
      titleRu?: string
      descriptionRu?: string
    }
  ): Promise<NormalizedMarketplaceProduct> {
    const config = await this.getOrCreateConfig()
    const pricingConfig = configRecordToPricingInput(config)
    const rows = (await this.listMarketplaceProducts({
      id: productId,
    })) as unknown as ProductRecord[]

    if (!rows.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Marketplace product ${productId} not found`
      )
    }

    const row = rows[0]

    if (input.mode === "manual") {
      const updated = (await this.updateMarketplaceProducts({
        id: row.id,
        title_uz: input.titleUz ?? row.title_uz,
        description_uz: input.descriptionUz ?? row.description_uz,
        title_ru: input.titleRu ?? row.title_ru,
        description_ru: input.descriptionRu ?? row.description_ru,
        translation_status: "manual",
        translation_provider: "manual",
      })) as unknown as ProductRecord

      return mapProductRecordToNormalized(updated, pricingConfig)
    }

    const cacheAdapter: TranslationCacheAdapter = {
      get: async (cacheKey: string) => {
        const hits = await this.listTranslationCaches({ cache_key: cacheKey })
        if (!hits.length) {
          return null
        }
        return {
          textUz: hits[0].text_uz,
          textRu: hits[0].text_ru,
          isManualOverride: hits[0].is_manual_override,
        }
      },
      set: async (entry) => {
        const existing = await this.listTranslationCaches({
          cache_key: entry.cacheKey,
        })
        if (existing.length > 0) {
          await this.updateTranslationCaches({
            id: existing[0].id,
            source_text: entry.sourceText,
            text_uz: entry.textUz,
            text_ru: entry.textRu,
            provider: entry.provider,
            is_manual_override: Boolean(entry.isManualOverride),
          })
          return
        }
        await this.createTranslationCaches({
          cache_key: entry.cacheKey,
          source_text: entry.sourceText,
          text_uz: entry.textUz,
          text_ru: entry.textRu,
          provider: entry.provider,
          is_manual_override: Boolean(entry.isManualOverride),
        })
      },
    }

    const service = new MarketplaceTranslationService({ cacheAdapter })
    const normalized = mapProductRecordToNormalized(row, pricingConfig)

    const translated = await service.translateProduct({
      titleZh: row.original_title_zh,
      descriptionZh: row.original_description_zh,
      specifications: normalized.specifications.map((s) => ({
        keyZh: s.keyZh,
        valueZh: s.valueZh,
      })),
      variants: normalized.variants.map((v) => ({
        externalVariantId: v.externalVariantId,
        labelZh: v.labelZh,
        options: v.options.map((o) => ({
          nameZh: o.nameZh,
          valueZh: o.valueZh,
        })),
      })),
    })

    if (translated.status === "translated") {
      const mergedSpecs = normalized.specifications.map((spec, idx) => ({
        ...spec,
        keyUz: translated.specifications[idx]?.keyUz ?? spec.keyUz,
        keyRu: translated.specifications[idx]?.keyRu ?? spec.keyRu,
        valueUz: translated.specifications[idx]?.valueUz ?? spec.valueUz,
        valueRu: translated.specifications[idx]?.valueRu ?? spec.valueRu,
      }))

      const mergedVariants = normalized.variants.map((variant, vIdx) => ({
        ...variant,
        labelUz: translated.variants[vIdx]?.labelUz ?? variant.labelUz,
        labelRu: translated.variants[vIdx]?.labelRu ?? variant.labelRu,
        options: variant.options.map((opt, oIdx) => ({
          ...opt,
          nameUz:
            translated.variants[vIdx]?.options[oIdx]?.nameUz ?? opt.nameUz,
          nameRu:
            translated.variants[vIdx]?.options[oIdx]?.nameRu ?? opt.nameRu,
          valueUz:
            translated.variants[vIdx]?.options[oIdx]?.valueUz ?? opt.valueUz,
          valueRu:
            translated.variants[vIdx]?.options[oIdx]?.valueRu ?? opt.valueRu,
        })),
      }))

      const updated = (await this.updateMarketplaceProducts({
        id: row.id,
        title_uz: translated.titleUz,
        description_uz: translated.descriptionUz,
        title_ru: translated.titleRu,
        description_ru: translated.descriptionRu,
        specifications: mergedSpecs,
        variants: mergedVariants,
        translation_status: "translated",
        translation_provider: translated.provider,
      })) as unknown as ProductRecord

      return mapProductRecordToNormalized(updated, pricingConfig)
    }

    const updatedStatus = (await this.updateMarketplaceProducts({
      id: row.id,
      translation_status: translated.status,
      translation_provider: translated.provider,
    })) as unknown as ProductRecord

    return mapProductRecordToNormalized(updatedStatus, pricingConfig)
  }
}

export default MarketplaceModuleService
