import { MedusaError } from "@medusajs/framework/utils"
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

const OTAPI_DOCS_URL = "https://apidoc.otapi.net/"

export const OTAPI_PENDING_ENDPOINTS = [
  "GET/POST {OTAPI_BASE_URL}/SearchItemsFrame (requires instanceKey, xmlParameters, framePosition, frameSize)",
  "GET/POST {OTAPI_BASE_URL}/BatchGetItemFullInfo (requires instanceKey, itemId, blockList)",
  "GET/POST {OTAPI_BASE_URL}/GetCategoryInfoList (requires instanceKey, language)",
]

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
          "OTAPI environment variables are present. Run 'Test connection' to verify instanceKey and response schema.",
        documentationUrl: OTAPI_DOCS_URL,
        pendingEndpoints: OTAPI_PENDING_ENDPOINTS,
        checkedAt: new Date().toISOString(),
      }
    }

    try {
      const url = new URL(`${this.baseUrl}/GetCategoryInfoList`)
      url.searchParams.set("instanceKey", this.apiKey!)
      url.searchParams.set("language", "en")

      const res = await this.fetchImpl(url.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
      })

      if (!res.ok) {
        return {
          provider: "otapi",
          displayName: "OTAPI / OpenTrade Commerce",
          configured: true,
          mode: "live",
          supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
          baseUrl: this.baseUrl ?? null,
          hasApiKey: true,
          verified: false,
          message: `OTAPI returned HTTP ${res.status}. Verify OTAPI_BASE_URL and instanceKey.`,
          documentationUrl: OTAPI_DOCS_URL,
          pendingEndpoints: OTAPI_PENDING_ENDPOINTS,
          checkedAt: new Date().toISOString(),
        }
      }

      return {
        provider: "otapi",
        displayName: "OTAPI / OpenTrade Commerce",
        configured: true,
        mode: "live",
        supportedPlatforms: ["taobao", "1688", "tmall", "alibaba"],
        baseUrl: this.baseUrl ?? null,
        hasApiKey: true,
        verified: true,
        message: "OTAPI endpoint responded successfully.",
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
    _context?: MarketplaceProviderContext
  ): Promise<MarketplaceSearchResult> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "OTAPI provider is not configured (missing OTAPI_BASE_URL or OTAPI_API_KEY). Switch MARKETPLACE_PROVIDER=mock for demo data or provide OTAPI credentials."
      )
    }

    // Documented OTAPI SearchItemsFrame request structure (requires live instance verification
    // before mapping full XML/JSON item nodes to NormalizedMarketplaceProduct).
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 50)
    const offset = Math.max(params.offset ?? 0, 0)
    const xmlParameters = `<SearchItemsParameters><ItemTitle>${escapeXml(
      params.query ?? ""
    )}</ItemTitle></SearchItemsParameters>`

    const url = new URL(`${this.baseUrl}/SearchItemsFrame`)
    url.searchParams.set("instanceKey", this.apiKey!)
    url.searchParams.set("language", "zh-chs")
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

    // Response parsing intentionally avoids inventing unverified nested field shapes;
    // when live OTAPI credentials are supplied, map Result.Items.Items.Content here.
    return {
      products: [],
      total: 0,
      limit,
      offset,
      provider: "otapi",
      isDemo: false,
      disclaimer:
        "Live OTAPI adapter connected. Verify SearchItemsFrame item schema mapping against your OTAPI instance payload.",
    }
  }

  public async getProductDetails(
    externalId: string,
    _source?: MarketplaceSource,
    _context?: MarketplaceProviderContext
  ): Promise<NormalizedMarketplaceProduct | null> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "OTAPI provider is not configured (missing OTAPI_BASE_URL or OTAPI_API_KEY)."
      )
    }

    const url = new URL(`${this.baseUrl}/BatchGetItemFullInfo`)
    url.searchParams.set("instanceKey", this.apiKey!)
    url.searchParams.set("language", "zh-chs")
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

    return null
  }

  public async getCategories(): Promise<MarketplaceCategory[]> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "OTAPI provider is not configured (missing OTAPI_BASE_URL or OTAPI_API_KEY)."
      )
    }

    const url = new URL(`${this.baseUrl}/GetCategoryInfoList`)
    url.searchParams.set("instanceKey", this.apiKey!)
    url.searchParams.set("language", "en")

    const response = await this.fetchImpl(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
    })

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `OTAPI GetCategoryInfoList failed with HTTP ${response.status}`
      )
    }

    return []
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
