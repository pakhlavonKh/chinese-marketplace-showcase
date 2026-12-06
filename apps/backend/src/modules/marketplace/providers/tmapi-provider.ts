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

const TMAPI_DOCS_URL = "https://tmapi.top/docs/start"
const DEFAULT_TMAPI_BASE_URL = "http://api.tmapi.top"

export const TMAPI_PENDING_ENDPOINTS = [
  "GET {TMAPI_BASE_URL}/taobao/item_detail?item_id={id} (header: apikey)",
  "POST {TMAPI_BASE_URL}/taobao/item_detail_by_url (header: apikey)",
  "GET {TMAPI_BASE_URL}/1688/item_detail?item_id={id} (header: apikey)",
  "1688 / Pinduoduo / Alibaba keyword search & category endpoints (verify exact paths per active TMAPI plan)",
]

export class TmapiProviderAdapter implements MarketplaceProviderAdapter {
  public readonly name = "tmapi" as const
  private readonly baseUrl: string
  private readonly apiKey: string | undefined
  private readonly fetchImpl: typeof fetch

  constructor(options?: {
    baseUrl?: string
    apiKey?: string
    fetchImpl?: typeof fetch
  }) {
    this.baseUrl = (
      options?.baseUrl ||
      process.env.TMAPI_BASE_URL ||
      DEFAULT_TMAPI_BASE_URL
    ).replace(/\/+$/, "")
    this.apiKey = options?.apiKey ?? process.env.TMAPI_API_KEY
    this.fetchImpl = options?.fetchImpl ?? fetch
  }

  public isConfigured(): boolean {
    return Boolean(this.baseUrl && this.apiKey)
  }

  public async getProviderStatus(
    liveCheck = false
  ): Promise<MarketplaceProviderStatus> {
    const hasApiKey = Boolean(this.apiKey)

    if (!hasApiKey) {
      return {
        provider: "tmapi",
        displayName: "TMAPI (Taobao / 1688 / Pinduoduo / Alibaba)",
        configured: false,
        mode: "unconfigured",
        supportedPlatforms: [
          "taobao",
          "1688",
          "tmall",
          "pinduoduo",
          "alibaba",
        ],
        baseUrl: this.baseUrl,
        hasApiKey: false,
        verified: false,
        message:
          "TMAPI_API_KEY is not configured. Add TMAPI_BASE_URL and TMAPI_API_KEY to verify live TMAPI endpoints.",
        documentationUrl: TMAPI_DOCS_URL,
        pendingEndpoints: TMAPI_PENDING_ENDPOINTS,
        checkedAt: new Date().toISOString(),
      }
    }

    if (!liveCheck) {
      return {
        provider: "tmapi",
        displayName: "TMAPI (Taobao / 1688 / Pinduoduo / Alibaba)",
        configured: true,
        mode: "live",
        supportedPlatforms: [
          "taobao",
          "1688",
          "tmall",
          "pinduoduo",
          "alibaba",
        ],
        baseUrl: this.baseUrl,
        hasApiKey: true,
        verified: false,
        message:
          "TMAPI environment variables are present. Run 'Test connection' with a valid TMAPI token to verify account quota and endpoints.",
        documentationUrl: TMAPI_DOCS_URL,
        pendingEndpoints: TMAPI_PENDING_ENDPOINTS,
        checkedAt: new Date().toISOString(),
      }
    }

    try {
      // Uses the documented Taobao item_detail probe shape; credentials and account plan
      // determine which platform endpoints return 200 vs 401/403.
      const url = new URL(`${this.baseUrl}/taobao/item_detail`)
      url.searchParams.set("item_id", "649752139926")

      const res = await this.fetchImpl(url.toString(), {
        method: "GET",
        headers: {
          Accept: "application/json",
          apikey: this.apiKey!,
        },
      })

      const payload = (await res.json().catch(() => null)) as
        | { code?: number; message?: string; msg?: string }
        | null
      const upstreamMsg = payload?.message ?? payload?.msg
      const detail =
        payload?.code || upstreamMsg
          ? ` (${[payload?.code, upstreamMsg].filter(Boolean).join(": ")})`
          : ""

      if (!res.ok || (typeof payload?.code === "number" && payload.code !== 200)) {
        return {
          provider: "tmapi",
          displayName: "TMAPI (Taobao / 1688 / Pinduoduo / Alibaba)",
          configured: true,
          mode: "live",
          supportedPlatforms: [
            "taobao",
            "1688",
            "tmall",
            "pinduoduo",
            "alibaba",
          ],
          baseUrl: this.baseUrl,
          hasApiKey: true,
          verified: false,
          message: `TMAPI returned HTTP ${res.status}${detail}. Verify TMAPI_API_KEY, account quota, and subscribed platform plan.`,
          documentationUrl: TMAPI_DOCS_URL,
          pendingEndpoints: TMAPI_PENDING_ENDPOINTS,
          checkedAt: new Date().toISOString(),
        }
      }

      return {
        provider: "tmapi",
        displayName: "TMAPI (Taobao / 1688 / Pinduoduo / Alibaba)",
        configured: true,
        mode: "live",
        supportedPlatforms: [
          "taobao",
          "1688",
          "tmall",
          "pinduoduo",
          "alibaba",
        ],
        baseUrl: this.baseUrl,
        hasApiKey: true,
        verified: true,
        message: "TMAPI endpoint responded successfully.",
        documentationUrl: TMAPI_DOCS_URL,
        pendingEndpoints: [],
        checkedAt: new Date().toISOString(),
      }
    } catch (err) {
      return {
        provider: "tmapi",
        displayName: "TMAPI (Taobao / 1688 / Pinduoduo / Alibaba)",
        configured: true,
        mode: "live",
        supportedPlatforms: [
          "taobao",
          "1688",
          "tmall",
          "pinduoduo",
          "alibaba",
        ],
        baseUrl: this.baseUrl,
        hasApiKey: true,
        verified: false,
        message:
          err instanceof Error
            ? `TMAPI connection failed: ${err.message}`
            : "TMAPI connection failed.",
        documentationUrl: TMAPI_DOCS_URL,
        pendingEndpoints: TMAPI_PENDING_ENDPOINTS,
        checkedAt: new Date().toISOString(),
      }
    }
  }

  public async searchProducts(
    _params: MarketplaceSearchParams,
    _context?: MarketplaceProviderContext
  ): Promise<MarketplaceSearchResult> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "TMAPI provider is not configured (missing TMAPI_API_KEY). Provide TMAPI credentials or switch to OTAPI."
      )
    }

    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "TMAPI search endpoint path depends on target platform subscription (1688/Taobao/Pinduoduo/Alibaba) and requires live TMAPI dashboard verification."
    )
  }

  public async getProductDetails(
    externalId: string,
    source: MarketplaceSource = "taobao",
    _context?: MarketplaceProviderContext
  ): Promise<NormalizedMarketplaceProduct | null> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "TMAPI provider is not configured (missing TMAPI_API_KEY)."
      )
    }

    const endpoint =
      source === "1688" ? "/1688/item_detail" : "/taobao/item_detail"

    const url = new URL(`${this.baseUrl}${endpoint}`)
    url.searchParams.set("item_id", externalId)

    const response = await this.fetchImpl(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        apikey: this.apiKey!,
      },
    })

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `TMAPI ${endpoint} failed with HTTP ${response.status}`
      )
    }

    // Response schema mapping awaits live TMAPI credential verification.
    return null
  }

  public async getCategories(): Promise<MarketplaceCategory[]> {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "TMAPI provider is not configured (missing TMAPI_API_KEY)."
      )
    }

    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "TMAPI category tree endpoint requires active 1688/Taobao TMAPI plan verification."
    )
  }
}
