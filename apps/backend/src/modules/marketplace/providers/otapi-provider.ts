import { MedusaError } from "@medusajs/framework/utils"
import { MARKETPLACE_CATEGORIES } from "../categories"
import { normalizeMarketplaceProduct } from "../services/normalizer"
import { getEnvPricingConfig } from "../services/pricing-engine"
import type {
  MarketplaceCategory,
  MarketplaceCategorySlug,
  MarketplaceProviderStatus,
  MarketplaceSearchParams,
  MarketplaceSearchResult,
  MarketplaceSource,
  NormalizedMarketplaceProduct,
  StockStatus,
} from "../types"
import type {
  MarketplaceProviderAdapter,
  MarketplaceProviderContext,
  RawMarketplaceProduct,
  RawProviderSpecification,
  RawProviderVariant,
} from "./types"

const OTAPI_DOCS_URL = "https://apidoc.otapi.net/"

export const OTAPI_PENDING_ENDPOINTS = [
  "GET {OTAPI_BASE_URL}/GetRootCategoryInfoList (requires instanceKey, language)",
  "GET {OTAPI_BASE_URL}/SearchItemsFrame (requires instanceKey, xmlParameters, framePosition, frameSize)",
  "GET {OTAPI_BASE_URL}/BatchGetItemFullInfo (requires instanceKey, itemId, blockList)",
]

const OTAPI_CATEGORY_IDS: Record<MarketplaceCategorySlug, string> = {
  electronics: "abb-7",
  clothing: "abb-10165",
  shoes: "abb-1038378",
  "home-kitchen": "abb-201547801",
  accessories: "abb-1042954",
}

type OtapiAnswer<T = Record<string, unknown>> = {
  ErrorCode?: string
  ErrorDescription?: string
  Result?: T
  CategoryInfoList?: {
    Content?: OtapiCategoryNode[]
  }
}

type OtapiCategoryNode = {
  Id: string
  ProviderType?: string
  ExternalId?: string
  Name?: string
  IsHidden?: boolean
}

type OtapiPicture = {
  Url?: string
  Large?: { Url?: string }
  Medium?: { Url?: string }
  IsMain?: boolean
}

type OtapiAttribute = {
  Pid?: string
  Vid?: string
  PropertyName?: string
  Value?: string
  OriginalPropertyName?: string
  OriginalValue?: string
  IsConfigurator?: boolean
  ImageUrl?: string
  MiniImageUrl?: string
}

type OtapiConfiguredItem = {
  Id: string
  SkuId?: string
  Quantity?: number
  Configurators?: Array<{ Pid?: string; Vid?: string }>
  Price?: {
    OriginalPrice?: number
    MarginPrice?: number
  }
}

type OtapiRawItem = {
  Id: string
  ProviderType?: string
  UpdatedTime?: string
  LastUpdatedTime?: string
  Title?: string
  OriginalTitle?: string
  CategoryId?: string
  ExternalCategoryId?: string
  VendorName?: string
  Description?: string
  BrandName?: string
  TaobaoItemUrl?: string
  ExternalItemUrl?: string
  MainPictureUrl?: string
  MasterQuantity?: number
  PhysicalParameters?: { Weight?: number }
  Price?: {
    OriginalPrice?: number
    MarginPrice?: number
  }
  Pictures?: OtapiPicture[]
  Attributes?: OtapiAttribute[]
  ConfiguredItems?: OtapiConfiguredItem[]
}

export class OtapiProviderAdapter implements MarketplaceProviderAdapter {
  public readonly name = "otapi" as const
  private readonly baseUrl: string | undefined
  private readonly apiKey: string | undefined
  private readonly fetchImpl: typeof fetch

  constructor(options?: {
    baseUrl?: string
    apiKey?: string
    fetchImpl?: typeof fetch
  }) {
    this.baseUrl = (options?.baseUrl ?? process.env.OTAPI_BASE_URL)?.replace(
      /\/+$/,
      ""
    )
    this.apiKey = options?.apiKey ?? process.env.OTAPI_API_KEY
    this.fetchImpl = options?.fetchImpl ?? fetch
  }

  public isConfigured(): boolean {
    return Boolean(this.baseUrl && this.apiKey)
  }

  public async getProviderStatus(
    liveCheck = false
  ): Promise<MarketplaceProviderStatus> {
    const hasBaseUrl = Boolean(this.baseUrl)
    const hasApiKey = Boolean(this.apiKey)

    if (!hasBaseUrl || !hasApiKey) {
      return {
        provider: "otapi",
        displayName: "OTAPI / OpenTrade Commerce",
        configured: false,
        mode: "unconfigured",
        supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
        baseUrl: this.baseUrl ?? null,
        hasApiKey,
        verified: false,
        message:
          "OTAPI credentials (OTAPI_BASE_URL and OTAPI_API_KEY / instanceKey) are not configured. Configure credentials to query live Chinese marketplaces.",
        documentationUrl: OTAPI_DOCS_URL,
        pendingEndpoints: OTAPI_PENDING_ENDPOINTS,
        checkedAt: new Date().toISOString(),
      }
    }

    if (!liveCheck) {
      return {
        provider: "otapi",
        displayName: "OTAPI / OpenTrade Commerce",
        configured: true,
        mode: "live",
        supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
        baseUrl: this.baseUrl ?? null,
        hasApiKey: true,
        verified: false,
        message:
          "OTAPI environment variables are present. Run 'Test provider connection' to verify instanceKey and response schema.",
        documentationUrl: OTAPI_DOCS_URL,
        pendingEndpoints: [],
        checkedAt: new Date().toISOString(),
      }
    }

    try {
      const url = new URL(`${this.baseUrl}/GetRootCategoryInfoList`)
      url.searchParams.set("instanceKey", this.apiKey!)
      url.searchParams.set("language", "en")

      const res = await this.fetchImpl(url.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
      })

      const payload = (await res.json().catch(() => null)) as OtapiAnswer | null

      if (!res.ok || payload?.ErrorCode !== "Ok") {
        const detail = payload?.ErrorCode
          ? ` (${payload.ErrorCode}${
              payload.ErrorDescription ? `: ${payload.ErrorDescription}` : ""
            })`
          : ""
        return {
          provider: "otapi",
          displayName: "OTAPI / OpenTrade Commerce",
          configured: true,
          mode: "live",
          supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
          baseUrl: this.baseUrl ?? null,
          hasApiKey: true,
          verified: false,
          message: `OTAPI returned HTTP ${res.status}${detail}. Verify OTAPI_BASE_URL and instanceKey.`,
          documentationUrl: OTAPI_DOCS_URL,
          pendingEndpoints: OTAPI_PENDING_ENDPOINTS,
          checkedAt: new Date().toISOString(),
        }
      }

      const categoryCount = payload.CategoryInfoList?.Content?.length ?? 0

      return {
        provider: "otapi",
        displayName: "OTAPI / OpenTrade Commerce",
        configured: true,
        mode: "live",
        supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
        baseUrl: this.baseUrl ?? null,
        hasApiKey: true,
        verified: true,
        message: `OTAPI GetRootCategoryInfoList responded with ErrorCode=Ok (${categoryCount} categories).`,
        documentationUrl: OTAPI_DOCS_URL,
        pendingEndpoints: [],
        checkedAt: new Date().toISOString(),
      }
    } catch (err) {
      return {
        provider: "otapi",
        displayName: "OTAPI / OpenTrade Commerce",
        configured: true,
        mode: "live",
        supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
        baseUrl: this.baseUrl ?? null,
        hasApiKey: true,
        verified: false,
        message:
          err instanceof Error
            ? `OTAPI connection failed: ${err.message}`
            : "OTAPI connection failed.",
        documentationUrl: OTAPI_DOCS_URL,
        pendingEndpoints: OTAPI_PENDING_ENDPOINTS,
        checkedAt: new Date().toISOString(),
      }
    }
  }

  public async searchProducts(
    params: MarketplaceSearchParams,
    context?: MarketplaceProviderContext
  ): Promise<MarketplaceSearchResult> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "OTAPI provider is not configured (missing OTAPI_BASE_URL or OTAPI_API_KEY). Configure OTAPI credentials to query live Chinese marketplaces."
      )
    }

    const pricingConfig = context?.pricingConfig ?? getEnvPricingConfig()
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 50)
    const offset = Math.max(params.offset ?? 0, 0)
    const query = (params.query ?? "").trim()
    const category =
      params.category && params.category !== "all"
        ? params.category.trim().toLowerCase()
        : undefined
    const source =
      params.source && params.source !== "all" ? params.source : undefined

    const xmlParts: string[] = []
    if (query) {
      xmlParts.push(`<ItemTitle>${escapeXml(query)}</ItemTitle>`)
    }
    if (category) {
      const otapiCatId =
        OTAPI_CATEGORY_IDS[category as MarketplaceCategorySlug] ??
        (category.startsWith("abb-") ? category : undefined)
      if (otapiCatId) {
        xmlParts.push(`<CategoryId>${escapeXml(otapiCatId)}</CategoryId>`)
      }
    }
    const providerFilter = mapSourceToOtapiProvider(source)
    if (providerFilter) {
      xmlParts.push(`<Provider>${escapeXml(providerFilter)}</Provider>`)
    }

    const xmlParameters =
      xmlParts.length > 0
        ? `<SearchItemsParameters>${xmlParts.join("")}</SearchItemsParameters>`
        : "<SearchItemsParameters/>"

    const url = new URL(`${this.baseUrl}/SearchItemsFrame`)
    url.searchParams.set("instanceKey", this.apiKey!)
    url.searchParams.set("language", "en")
    url.searchParams.set("xmlParameters", xmlParameters)
    url.searchParams.set("framePosition", String(offset))
    url.searchParams.set("frameSize", String(limit))

    const response = await this.fetchImpl(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
    })

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI SearchItemsFrame failed with HTTP ${response.status}`
      )
    }

    const payload = (await response.json().catch(() => null)) as OtapiAnswer<{
      Items?: {
        Content?: OtapiRawItem[]
        TotalCount?: number
      }
    }> | null

    if (!payload) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        "OTAPI SearchItemsFrame returned empty response."
      )
    }

    if (payload.ErrorCode === "AccessDenied") {
      return {
        products: [],
        total: 0,
        limit,
        offset,
        provider: "otapi",
        isDemo: false,
        disclaimer:
          payload.ErrorDescription ??
          "Requested marketplace source requires an enabled OTAPI provider feature.",
      }
    }

    if (payload.ErrorCode !== "Ok") {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI SearchItemsFrame error ${payload.ErrorCode}: ${
          payload.ErrorDescription ?? "Unknown error"
        }`
      )
    }

    const rawItems = payload.Result?.Items?.Content ?? []
    const forcedCategory =
      category && category in OTAPI_CATEGORY_IDS
        ? (category as MarketplaceCategorySlug)
        : undefined

    const products = rawItems
      .filter((item) => item?.Id)
      .map((item) =>
        normalizeMarketplaceProduct(
          mapOtapiItemToRaw(item, forcedCategory),
          pricingConfig
        )
      )

    if (params.sort === "price_asc") {
      products.sort((a, b) => a.finalPriceUzs - b.finalPriceUzs)
    } else if (params.sort === "price_desc") {
      products.sort((a, b) => b.finalPriceUzs - a.finalPriceUzs)
    } else if (params.sort === "newest") {
      products.sort((a, b) => b.lastSyncedAt.localeCompare(a.lastSyncedAt))
    }

    return {
      products,
      total: Number(payload.Result?.Items?.TotalCount ?? products.length),
      limit,
      offset,
      provider: "otapi",
      isDemo: false,
      disclaimer: "Live catalog retrieved via OTAPI (otapi.net/service-json).",
    }
  }

  public async getProductDetails(
    externalId: string,
    _source?: MarketplaceSource,
    context?: MarketplaceProviderContext
  ): Promise<NormalizedMarketplaceProduct | null> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "OTAPI provider is not configured (missing OTAPI_BASE_URL or OTAPI_API_KEY)."
      )
    }

    const pricingConfig = context?.pricingConfig ?? getEnvPricingConfig()
    const url = new URL(`${this.baseUrl}/BatchGetItemFullInfo`)
    url.searchParams.set("instanceKey", this.apiKey!)
    url.searchParams.set("language", "en")
    url.searchParams.set("itemId", externalId)
    url.searchParams.set("blockList", "Description,Properties")

    const response = await this.fetchImpl(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
    })

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI BatchGetItemFullInfo failed with HTTP ${response.status}`
      )
    }

    const payload = (await response.json().catch(() => null)) as OtapiAnswer<{
      Item?: OtapiRawItem
    }> | null

    if (!payload) {
      return null
    }

    if (payload.ErrorCode === "NotFound") {
      return null
    }

    if (payload.ErrorCode !== "Ok" || !payload.Result?.Item) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI BatchGetItemFullInfo error ${payload.ErrorCode}: ${
          payload.ErrorDescription ?? "Item unavailable"
        }`
      )
    }

    return normalizeMarketplaceProduct(
      mapOtapiItemToRaw(payload.Result.Item),
      pricingConfig
    )
  }

  public async getCategories(): Promise<MarketplaceCategory[]> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "OTAPI provider is not configured (missing OTAPI_BASE_URL or OTAPI_API_KEY)."
      )
    }

    const url = new URL(`${this.baseUrl}/GetRootCategoryInfoList`)
    url.searchParams.set("instanceKey", this.apiKey!)
    url.searchParams.set("language", "en")

    const response = await this.fetchImpl(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
    })

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI GetRootCategoryInfoList failed with HTTP ${response.status}`
      )
    }

    const payload = (await response.json().catch(() => null)) as OtapiAnswer | null
    if (!payload || payload.ErrorCode !== "Ok") {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI GetRootCategoryInfoList error ${payload?.ErrorCode ?? "UNKNOWN"}`
      )
    }

    const rootNodes = payload.CategoryInfoList?.Content ?? []
    const rootById = new Map(rootNodes.map((node) => [node.Id, node]))

    return MARKETPLACE_CATEGORIES.map((category) => {
      const otapiId = OTAPI_CATEGORY_IDS[category.slug]
      const matched = rootById.get(otapiId)
      return {
        ...category,
        externalId: matched?.Id ?? otapiId,
        productCount: matched ? 1 : 0,
      }
    })
  }
}

function mapSourceToOtapiProvider(source?: MarketplaceSource): string | null {
  switch (source) {
    case "taobao":
      return "Taobao"
    case "tmall":
      return "Tmall"
    case "pinduoduo":
      return "Pinduoduo"
    case "alibaba":
      return "Alibaba"
    case "1688":
      return "Alibaba1688"
    default:
      return null
  }
}

function mapOtapiProviderSource(providerType?: string): MarketplaceSource {
  const lower = (providerType ?? "").toLowerCase()
  if (lower.includes("1688")) {
    return "1688"
  }
  if (lower.includes("tmall")) {
    return "tmall"
  }
  if (lower.includes("taobao")) {
    return "taobao"
  }
  if (lower.includes("pinduoduo")) {
    return "pinduoduo"
  }
  return "alibaba"
}

function inferOtapiCategorySlug(
  categoryId?: string,
  text = ""
): MarketplaceCategorySlug {
  const idLower = (categoryId ?? "").toLowerCase()
  if (idLower === "abb-1038378") {
    return "shoes"
  }
  if (["abb-10165", "abb-10166", "abb-311", "abb-312"].includes(idLower)) {
    return "clothing"
  }
  if (["abb-201547801", "abb-96", "abb-15", "abb-201547901"].includes(idLower)) {
    return "home-kitchen"
  }
  if (["abb-1042954", "abb-54"].includes(idLower)) {
    return "accessories"
  }
  if (["abb-7", "abb-6", "abb-57", "abb-5"].includes(idLower)) {
    return "electronics"
  }

  const lower = text.toLowerCase()
  if (/shoe|sneaker|boot|slipper|loafer|footwear|鞋|靴/.test(lower)) {
    return "shoes"
  }
  if (/shirt|jacket|hoodie|dress|cloth|apparel|jacket|coat|衣|裤|裙|衫/.test(lower)) {
    return "clothing"
  }
  if (/kitchen|kettle|coffee|mug|bottle|home|fryer|cook|厨|杯|壶|家居/.test(lower)) {
    return "home-kitchen"
  }
  if (/bag|backpack|glass|wallet|belt|luggage|accessor|包|眼镜|表带/.test(lower)) {
    return "accessories"
  }
  return "electronics"
}

function normalizeImageUrl(url?: string): string | null {
  if (!url) {
    return null
  }
  const trimmed = url.trim()
  if (!trimmed) {
    return null
  }
  return trimmed.startsWith("//") ? `https:${trimmed}` : trimmed
}

function extractImages(item: OtapiRawItem): string[] {
  const urls = new Set<string>()
  const main = normalizeImageUrl(item.MainPictureUrl)
  if (main) {
    urls.add(main)
  }
  for (const pic of item.Pictures ?? []) {
    const candidate = normalizeImageUrl(
      pic.Large?.Url || pic.Medium?.Url || pic.Url
    )
    if (candidate) {
      urls.add(candidate)
    }
  }
  return Array.from(urls)
}

function stripHtmlDescription(
  rawHtml?: string,
  fallbackText?: string
): string {
  const cleaned = (rawHtml ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  return cleaned || fallbackText || ""
}

function mapStockStatus(quantity?: number): StockStatus {
  if (typeof quantity !== "number") {
    return "unknown"
  }
  if (quantity <= 0) {
    return "out_of_stock"
  }
  if (quantity <= 10) {
    return "low_stock"
  }
  return "in_stock"
}

function mapOtapiItemToRaw(
  item: OtapiRawItem,
  forcedCategory?: MarketplaceCategorySlug
): RawMarketplaceProduct {
  const source = mapOtapiProviderSource(item.ProviderType)
  const originalTitleZh = item.OriginalTitle || item.Title || item.Id
  const titleEnOrRu = item.Title || ""
  const hasCyrillicTitle = /[а-яА-ЯёЁ]/.test(titleEnOrRu)
  const basePriceCny = Number(
    item.Price?.OriginalPrice ?? item.Price?.MarginPrice ?? 0
  )

  const attributes = item.Attributes ?? []
  const configuratorMap = new Map<string, OtapiAttribute>()
  const specSeen = new Set<string>()
  const specifications: RawProviderSpecification[] = []

  for (const attr of attributes) {
    if (attr.IsConfigurator && attr.Pid && attr.Vid) {
      configuratorMap.set(`${attr.Pid}::${attr.Vid}`, attr)
      continue
    }

    const keyZh = (attr.OriginalPropertyName || attr.Pid || "").trim()
    const valueZh = (attr.OriginalValue || attr.Vid || "").trim()
    if (!keyZh || !valueZh) {
      continue
    }
    const dedupeKey = `${keyZh}:${valueZh}`
    if (specSeen.has(dedupeKey)) {
      continue
    }
    specSeen.add(dedupeKey)

    const valueTranslation = (attr.Value ?? "").trim()
    const keyTranslation = (attr.PropertyName ?? "").trim()
    const attrHasCyrillic = /[а-яА-ЯёЁ]/.test(`${keyTranslation}${valueTranslation}`)

    specifications.push({
      keyZh,
      keyUz: null,
      keyRu: attrHasCyrillic ? keyTranslation : null,
      valueZh,
      valueUz: null,
      valueRu: attrHasCyrillic ? valueTranslation : null,
    })
  }

  const variants: RawProviderVariant[] = (item.ConfiguredItems ?? [])
    .slice(0, 20)
    .map((ci, index) => {
      const options = (ci.Configurators ?? []).map((cfg) => {
        const attr =
          cfg.Pid && cfg.Vid
            ? configuratorMap.get(`${cfg.Pid}::${cfg.Vid}`)
            : undefined
        const nameZh = attr?.OriginalPropertyName || cfg.Pid || "规格"
        const valueZh = attr?.OriginalValue || cfg.Vid || "默认"
        const translatedValue = (attr?.Value ?? "").trim()
        const translatedName = (attr?.PropertyName ?? "").trim()
        const optionCyrillic = /[а-яА-ЯёЁ]/.test(
          `${translatedName}${translatedValue}`
        )

        return {
          nameZh,
          nameUz: null,
          nameRu: optionCyrillic ? translatedName : null,
          valueZh,
          valueUz: null,
          valueRu: optionCyrillic ? translatedValue : null,
        }
      })

      const labelZh =
        options.map((o) => o.valueZh).join(" / ") || `规格 ${index + 1}`
      const imageAttr = (ci.Configurators ?? [])
        .map((cfg) =>
          cfg.Pid && cfg.Vid
            ? configuratorMap.get(`${cfg.Pid}::${cfg.Vid}`)
            : undefined
        )
        .find((attr) => Boolean(attr?.ImageUrl || attr?.MiniImageUrl))

      return {
        externalVariantId: ci.Id,
        sku: ci.SkuId || `${item.Id.toUpperCase()}-${index + 1}`,
        labelZh,
        labelUz: null,
        labelRu: null,
        options,
        priceCny: Number(
          ci.Price?.OriginalPrice ?? ci.Price?.MarginPrice ?? basePriceCny
        ),
        stockStatus: mapStockStatus(ci.Quantity),
        stockQuantity: typeof ci.Quantity === "number" ? ci.Quantity : null,
        image: normalizeImageUrl(imageAttr?.ImageUrl || imageAttr?.MiniImageUrl),
      }
    })

  return {
    id: item.Id,
    externalId: item.Id,
    source,
    categorySlug:
      forcedCategory ??
      inferOtapiCategorySlug(
        item.CategoryId,
        `${originalTitleZh} ${titleEnOrRu}`
      ),
    originalTitleZh,
    originalDescriptionZh: stripHtmlDescription(
      item.Description,
      originalTitleZh
    ),
    titleUz: null,
    descriptionUz: null,
    titleRu: hasCyrillicTitle ? titleEnOrRu : null,
    descriptionRu: null,
    images: extractImages(item),
    originalPriceCny: basePriceCny,
    weightKg:
      typeof item.PhysicalParameters?.Weight === "number" &&
      item.PhysicalParameters.Weight > 0
        ? item.PhysicalParameters.Weight
        : null,
    stockStatus: mapStockStatus(item.MasterQuantity),
    originalUrl:
      item.ExternalItemUrl ||
      item.TaobaoItemUrl ||
      `https://detail.1688.com/offer/${item.Id.replace(/^abb-/, "")}.html`,
    variants,
    specifications,
    providerName: "otapi",
    isDemo: false,
    lastSyncedAt:
      item.LastUpdatedTime || item.UpdatedTime || new Date().toISOString(),
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
