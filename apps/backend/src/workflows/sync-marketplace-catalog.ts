import {
  ContainerRegistrationKeys,
  MedusaError,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
  toHandle,
} from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import { MARKETPLACE_MODULE } from "../modules/marketplace"
import { MARKETPLACE_CATEGORIES } from "../modules/marketplace/categories"
import { createMarketplaceProvider } from "../modules/marketplace/providers/registry"
import MarketplaceModuleService from "../modules/marketplace/service"
import type {
  NormalizedMarketplaceProduct,
  ProviderName,
} from "../modules/marketplace/types"

type SyncMarketplaceCatalogInput = {
  provider?: ProviderName
  limit?: number
}

type SyncLiveMarketplaceProductInput = {
  product: NormalizedMarketplaceProduct
}

const COURIER_SHIPPING_FEE_UZS = 35000

const fetchProviderCatalogStep = createStep(
  "fetch-provider-catalog",
  async (input: SyncMarketplaceCatalogInput, { container }) => {
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
    const config = await marketplaceService.getOrCreateConfig()
    const targetProvider = input.provider ?? config.active_provider
    const adapter = createMarketplaceProvider(targetProvider)

    const pricingConfig = {
      cnyToUzsRate: config.cny_to_uzs_rate,
      chinaDomesticShippingCny: config.china_domestic_shipping_cny,
      serviceFeePercent: config.service_fee_percent,
      shippingEstimatePerKgUzs: config.shipping_estimate_per_kg_uzs,
      defaultWeightKg: config.default_weight_kg,
      customsEstimatePercent: config.customs_estimate_percent,
      currencyBufferPercent: config.currency_buffer_percent,
      businessMarginPercent: config.business_margin_percent,
    }

    const requestedLimit = Math.min(Math.max(input.limit ?? 15, 1), 50)
    const perCategory = Math.max(
      1,
      Math.ceil(requestedLimit / MARKETPLACE_CATEGORIES.length)
    )

    const categoryBatches = await Promise.all(
      MARKETPLACE_CATEGORIES.map((category) =>
        adapter
          .searchProducts(
            { category: category.slug, limit: perCategory },
            { pricingConfig }
          )
          .catch(() => null)
      )
    )

    const seenIds = new Set<string>()
    const collected: NormalizedMarketplaceProduct[] = []

    for (const batch of categoryBatches) {
      for (const item of batch?.products ?? []) {
        if (!seenIds.has(item.externalId) && collected.length < requestedLimit) {
          seenIds.add(item.externalId)
          collected.push(item)
        }
      }
    }

    if (collected.length === 0) {
      const fallbackSearch = await adapter.searchProducts(
        { limit: requestedLimit },
        { pricingConfig }
      )
      for (const item of fallbackSearch.products) {
        if (!seenIds.has(item.externalId)) {
          seenIds.add(item.externalId)
          collected.push(item)
        }
      }
    }

    // Enrich search items with full SKU variants and attributes in bounded batches
    const enrichedProducts: NormalizedMarketplaceProduct[] = []
    for (let i = 0; i < collected.length; i += 5) {
      const slice = collected.slice(i, i + 5)
      const details = await Promise.all(
        slice.map(async (item) => {
          try {
            const detail = await adapter.getProductDetails(
              item.externalId,
              item.source,
              { pricingConfig }
            )
            return detail
              ? { ...detail, categorySlug: item.categorySlug }
              : item
          } catch {
            return item
          }
        })
      )
      enrichedProducts.push(...details)
    }

    return new StepResponse({
      provider: targetProvider,
      isDemo: false,
      products: enrichedProducts,
      autoTranslateEnabled: config.auto_translate_enabled,
    })
  }
)

const ensureUzbekistanRegionStep = createStep(
  "ensure-uzbekistan-region",
  async (_input: Record<string, never>, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const link = container.resolve(ContainerRegistrationKeys.LINK)
    const fulfillmentService = container.resolve(
      ModuleRegistrationName.FULFILLMENT
    )

    const { data: stores } = await query.graph({
      entity: "store",
      fields: ["id", "supported_currencies.currency_code", "default_sales_channel_id"],
    })
    const store = stores[0]
    if (!store) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        "Store not initialized. Run medusa db:migrate first."
      )
    }

    const existingCurrencies: string[] = (store.supported_currencies ?? [])
      .map((c: { currency_code?: string | null } | null) => c?.currency_code)
      .filter((c: string | null | undefined): c is string => Boolean(c))

    if (!existingCurrencies.includes("uzs")) {
      await updateStoresWorkflow(container).run({
        input: {
          selector: { id: store.id },
          update: {
            supported_currencies: [
              ...existingCurrencies.map((currency_code: string, idx: number) => ({
                currency_code,
                is_default: idx === 0,
              })),
              { currency_code: "uzs", is_default: false },
            ],
          },
        },
      })
    }

    const { data: regions } = await query.graph({
      entity: "region",
      fields: ["id", "name", "currency_code", "countries.iso_2"],
    })

    const existingUzRegion = regions.find(
      (r) =>
        r.currency_code?.toLowerCase() === "uzs" ||
        r.countries?.some(
          (c: { iso_2?: string | null } | null) =>
            c?.iso_2?.toLowerCase() === "uz"
        )
    )

    let uzRegionId = existingUzRegion?.id

    if (!uzRegionId) {
      const { result } = await createRegionsWorkflow(container).run({
        input: {
          regions: [
            {
              name: "Uzbekistan",
              currency_code: "uzs",
              countries: ["uz"],
              payment_providers: ["pp_system_default"],
              automatic_taxes: false,
            },
          ],
        },
      })
      uzRegionId = result[0].id
    }

    const { data: taxRegions } = await query.graph({
      entity: "tax_region",
      fields: ["id", "country_code"],
    })
    if (!taxRegions.some((tr) => tr.country_code?.toLowerCase() === "uz")) {
      await createTaxRegionsWorkflow(container).run({
        input: [{ country_code: "uz", provider_id: "tp_system" }],
      })
    }

    const { data: salesChannels } = await query.graph({
      entity: "sales_channel",
      fields: ["id", "name"],
    })
    const salesChannelId =
      store.default_sales_channel_id || salesChannels[0]?.id

    const { data: shippingProfiles } = await query.graph({
      entity: "shipping_profile",
      fields: ["id"],
    })
    const shippingProfileId = shippingProfiles[0]?.id

    const { data: locations } = await query.graph({
      entity: "stock_location",
      fields: ["id", "name"],
    })
    const existingLocation = locations.find((l) =>
      l.name?.toLowerCase().includes("tashkent")
    )

    let tashkentLocationId = existingLocation?.id

    if (!tashkentLocationId) {
      const { result } = await createStockLocationsWorkflow(container).run({
        input: {
          locations: [
            {
              name: "Tashkent Consolidation Hub",
              address: {
                city: "Tashkent",
                country_code: "UZ",
                address_1: "Bunyodkor Avenue 15",
              },
            },
          ],
        },
      })
      tashkentLocationId = result[0].id

      await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: tashkentLocationId },
        [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
      })

      if (salesChannelId) {
        await linkSalesChannelsToStockLocationWorkflow(container).run({
          input: {
            id: tashkentLocationId,
            add: [salesChannelId],
          },
        })
      }

      if (shippingProfileId) {
        const fulfillmentSet =
          await fulfillmentService.createFulfillmentSets({
            name: "Uzbekistan Cross-Border Delivery",
            type: "shipping",
            service_zones: [
              {
                name: "Uzbekistan Nationwide",
                geo_zones: [{ country_code: "uz", type: "country" }],
              },
            ],
          })

        await link.create({
          [Modules.STOCK_LOCATION]: { stock_location_id: tashkentLocationId },
          [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
        })

        await createShippingOptionsWorkflow(container).run({
          input: [
            {
              name: "Tashkent Pickup Hub",
              price_type: "flat",
              provider_id: "manual_manual",
              service_zone_id: fulfillmentSet.service_zones[0].id,
              shipping_profile_id: shippingProfileId,
              type: {
                label: "Pickup",
                description: "Free pickup from Tashkent consolidation center.",
                code: "uz-pickup",
              },
              prices: [
                { currency_code: "uzs", amount: 0 },
                { region_id: uzRegionId, amount: 0 },
              ],
              rules: [
                {
                  attribute: "enabled_in_store",
                  value: "true",
                  operator: "eq",
                },
                { attribute: "is_return", value: "false", operator: "eq" },
              ],
            },
            {
              name: "Uzbekistan Courier Delivery",
              price_type: "flat",
              provider_id: "manual_manual",
              service_zone_id: fulfillmentSet.service_zones[0].id,
              shipping_profile_id: shippingProfileId,
              type: {
                label: "Courier",
                description: "Door-to-door delivery within Uzbekistan.",
                code: "uz-courier",
              },
              prices: [
                { currency_code: "uzs", amount: COURIER_SHIPPING_FEE_UZS },
                { region_id: uzRegionId, amount: COURIER_SHIPPING_FEE_UZS },
              ],
              rules: [
                {
                  attribute: "enabled_in_store",
                  value: "true",
                  operator: "eq",
                },
                { attribute: "is_return", value: "false", operator: "eq" },
              ],
            },
          ],
        })
      }
    }

    return new StepResponse({
      regionId: uzRegionId,
      salesChannelId,
      shippingProfileId,
      supportedCurrencies: existingCurrencies.includes("uzs")
        ? existingCurrencies
        : [...existingCurrencies, "uzs"],
    })
  }
)

function buildMedusaProductOptionsAndVariants(
  product: NormalizedMarketplaceProduct,
  handle: string
) {
  const sourceVariants =
    product.variants.length > 0
      ? product.variants
      : [
          {
            externalVariantId: "default",
            sku: `${handle.toUpperCase()}-STD`,
            labelZh: "标准版",
            labelUz: "Standart",
            labelRu: "Стандарт",
            options: [],
            priceCny: product.originalPriceCny,
            finalPriceUzs: product.finalPriceUzs,
            stockStatus: product.stockStatus,
          },
        ]

  const optionTitles = Array.from(
    new Set(
      sourceVariants.flatMap((v) =>
        v.options.map((o) => (o.nameUz || o.nameZh || "Variant").trim())
      )
    )
  ).filter(Boolean)

  const normalizedOptionTitles =
    optionTitles.length > 0 ? optionTitles : ["Variant"]

  const optionValueSets = new Map<string, Set<string>>(
    normalizedOptionTitles.map((title) => [title, new Set<string>()])
  )

  const seenSkus = new Set<string>()
  const seenCombos = new Set<string>()
  const builtVariants: Array<{
    title: string
    sku: string
    manage_inventory: false
    options: Record<string, string>
    prices: Array<{ currency_code: string; amount: number }>
  }> = []

  sourceVariants.forEach((variant, idx) => {
    const optionsRecord: Record<string, string> = {}
    for (const title of normalizedOptionTitles) {
      const matched = variant.options.find(
        (o) => (o.nameUz || o.nameZh || "Variant").trim() === title
      )
      const val = (matched?.valueUz || matched?.valueZh || "Standard").trim()
      optionsRecord[title] = val
      optionValueSets.get(title)?.add(val)
    }

    const comboKey = JSON.stringify(optionsRecord)
    if (seenCombos.has(comboKey)) {
      return
    }
    seenCombos.add(comboKey)

    let sku = (variant.sku || `${handle.toUpperCase()}-${idx + 1}`).trim()
    while (seenSkus.has(sku)) {
      sku = `${sku}-${idx + 1}`
    }
    seenSkus.add(sku)

    builtVariants.push({
      title: (variant.labelUz || variant.labelZh || `Option ${idx + 1}`).trim(),
      sku,
      manage_inventory: false,
      options: optionsRecord,
      prices: [
        {
          currency_code: "uzs",
          amount: Math.max(1, Math.round(variant.finalPriceUzs)),
        },
      ],
    })
  })

  const productOptions = normalizedOptionTitles.map((title) => ({
    title,
    values: Array.from(optionValueSets.get(title) ?? ["Standard"]),
  }))

  return { productOptions, builtVariants, normalizedVariants: sourceVariants }
}

const syncMarketplaceProductsStep = createStep(
  "sync-marketplace-products",
  async (
    input: {
      products: NormalizedMarketplaceProduct[]
      provider: ProviderName
      isDemo: boolean
      autoTranslateEnabled: boolean
      salesChannelId?: string
      shippingProfileId?: string
      supportedCurrencies: string[]
    },
    { container }
  ) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

    const { data: existingCategories } = await query.graph({
      entity: "product_category",
      fields: ["id", "handle", "name"],
    })

    const missingCategories = MARKETPLACE_CATEGORIES.filter(
      (cat) => !existingCategories.some((ec) => ec.handle === cat.slug)
    )

    if (missingCategories.length > 0) {
      await createProductCategoriesWorkflow(container).run({
        input: {
          product_categories: missingCategories.map((cat) => ({
            name: cat.nameUz,
            handle: toHandle(cat.slug),
            description: cat.descriptionUz,
            is_active: true,
          })),
        },
      })
    }

    const { data: allCategories } = await query.graph({
      entity: "product_category",
      fields: ["id", "handle"],
    })
    const categoryIdByHandle = new Map(
      allCategories.map((c) => [c.handle, c.id])
    )

    const { data: existingMedusaProducts } = await query.graph({
      entity: "product",
      fields: ["id", "handle", "variants.id", "variants.sku"],
    })
    const medusaByHandle = new Map(
      existingMedusaProducts.map((p) => [p.handle, p])
    )

    const syncedProducts: NormalizedMarketplaceProduct[] = []

    for (const product of input.products) {
      const handle = toHandle(product.id)
      const existingMedusa = medusaByHandle.get(handle)
      const categoryId = categoryIdByHandle.get(product.categorySlug)

      const metadata = {
        marketplace_source: product.source,
        external_id: product.externalId,
        category_slug: product.categorySlug,
        original_title_zh: product.originalTitleZh,
        original_description_zh: product.originalDescriptionZh,
        title_uz: product.titleUz,
        description_uz: product.descriptionUz,
        title_ru: product.titleRu,
        description_ru: product.descriptionRu,
        original_price_cny: product.originalPriceCny,
        pricing_breakdown: product.pricingBreakdown,
        specifications: product.specifications,
        original_url: product.originalUrl,
        translation_status: product.translationStatus,
        is_demo: product.isDemo,
        provider_name: product.providerName,
      }

      let medusaProductId = existingMedusa?.id ?? null
      const variantMap: Record<string, string> = {}

      if (!existingMedusa && input.shippingProfileId && input.salesChannelId) {
        const { productOptions, builtVariants } =
          buildMedusaProductOptionsAndVariants(product, handle)

        const { result: createdList } = await createProductsWorkflow(
          container
        ).run({
          input: {
            products: [
              {
                title: product.titleUz || product.originalTitleZh,
                handle,
                subtitle: `${product.source.toUpperCase()} · ${product.originalTitleZh}`.slice(
                  0,
                  200
                ),
                description:
                  product.descriptionUz ||
                  product.originalDescriptionZh ||
                  product.originalTitleZh,
                status: ProductStatus.PUBLISHED,
                thumbnail: product.images[0],
                images: product.images.map((url) => ({ url })),
                weight: Math.round((product.weightKg ?? 0.5) * 1000),
                shipping_profile_id: input.shippingProfileId,
                category_ids: categoryId ? [categoryId] : [],
                sales_channels: [{ id: input.salesChannelId }],
                metadata,
                options: productOptions,
                variants: builtVariants,
              },
            ],
          },
        })

        const created = createdList[0]
        medusaProductId = created.id
        for (const cv of created.variants ?? []) {
          if (cv.sku) {
            variantMap[cv.sku] = cv.id
          }
        }
      } else if (existingMedusa) {
        for (const ev of existingMedusa.variants ?? []) {
          if (ev?.sku && ev?.id) {
            variantMap[ev.sku] = ev.id
          }
        }
        await updateProductsWorkflow(container).run({
          input: {
            selector: { id: existingMedusa.id },
            update: { metadata },
          },
        })
      }

      const fallbackSku = `${handle.toUpperCase()}-STD`
      const resolvedVariants =
        product.variants.length > 0
          ? product.variants.map((v, idx) => {
              const sku = (
                v.sku || `${handle.toUpperCase()}-${idx + 1}`
              ).trim()
              return {
                ...v,
                medusaVariantId:
                  variantMap[sku] ??
                  v.medusaVariantId ??
                  Object.values(variantMap)[idx] ??
                  Object.values(variantMap)[0] ??
                  null,
              }
            })
          : [
              {
                externalVariantId: "default",
                medusaVariantId:
                  variantMap[fallbackSku] ??
                  Object.values(variantMap)[0] ??
                  null,
                sku: fallbackSku,
                labelZh: "标准版",
                labelUz: "Standart",
                labelRu: "Стандарт",
                options: [],
                priceCny: product.originalPriceCny,
                finalPriceUzs: product.finalPriceUzs,
                stockStatus: product.stockStatus,
              },
            ]

      const enriched: NormalizedMarketplaceProduct = {
        ...product,
        medusaProductId,
        medusaHandle: handle,
        variants: resolvedVariants,
      }

      let saved = await marketplaceService.upsertNormalizedProduct(enriched)

      if (
        input.autoTranslateEnabled &&
        saved.translationStatus === "pending" &&
        process.env.OPENAI_API_KEY
      ) {
        saved = await marketplaceService.translateOrUpdateProduct(saved.id, {
          mode: "openai",
        })
      }

      syncedProducts.push(saved)
    }

    return new StepResponse({
      syncedCount: syncedProducts.length,
      provider: input.provider,
      isDemo: input.isDemo,
      products: syncedProducts,
    })
  }
)

export const syncMarketplaceCatalogWorkflowId = "sync-marketplace-catalog"

export const syncMarketplaceCatalogWorkflow = createWorkflow(
  syncMarketplaceCatalogWorkflowId,
  (input: SyncMarketplaceCatalogInput) => {
    const catalog = fetchProviderCatalogStep(input)
    const regionSetup = ensureUzbekistanRegionStep({})
    const result = syncMarketplaceProductsStep({
      products: catalog.products,
      provider: catalog.provider,
      isDemo: catalog.isDemo,
      autoTranslateEnabled: catalog.autoTranslateEnabled,
      salesChannelId: regionSetup.salesChannelId,
      shippingProfileId: regionSetup.shippingProfileId,
      supportedCurrencies: regionSetup.supportedCurrencies,
    })

    return new WorkflowResponse(result)
  }
)

const prepareSingleLiveProductStep = createStep(
  "prepare-single-live-product",
  async (input: SyncLiveMarketplaceProductInput, { container }) => {
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
    const config = await marketplaceService.getOrCreateConfig()
    return new StepResponse({
      products: [input.product],
      provider: input.product.providerName,
      isDemo: false,
      autoTranslateEnabled: config.auto_translate_enabled,
    })
  }
)

export const syncLiveMarketplaceProductWorkflowId =
  "sync-live-marketplace-product"

export const syncLiveMarketplaceProductWorkflow = createWorkflow(
  syncLiveMarketplaceProductWorkflowId,
  (input: SyncLiveMarketplaceProductInput) => {
    const regionSetup = ensureUzbekistanRegionStep({})
    const payload = prepareSingleLiveProductStep(input)
    const result = syncMarketplaceProductsStep({
      products: payload.products,
      provider: payload.provider,
      isDemo: payload.isDemo,
      autoTranslateEnabled: payload.autoTranslateEnabled,
      salesChannelId: regionSetup.salesChannelId,
      shippingProfileId: regionSetup.shippingProfileId,
      supportedCurrencies: regionSetup.supportedCurrencies,
    })

    return new WorkflowResponse(result)
  }
)

export default syncMarketplaceCatalogWorkflow
