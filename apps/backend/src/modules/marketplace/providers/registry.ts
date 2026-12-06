import type { ProviderName } from "../types"
import { OtapiProviderAdapter } from "./otapi-provider"
import { TmapiProviderAdapter } from "./tmapi-provider"
import type { MarketplaceProviderAdapter } from "./types"

export function normalizeProviderName(value?: string | null): ProviderName {
  const lower = (value ?? "").trim().toLowerCase()
  if (lower === "tmapi") {
    return "tmapi"
  }
  return "otapi"
}

export function getEnvMarketplaceProvider(): ProviderName {
  return normalizeProviderName(process.env.MARKETPLACE_PROVIDER)
}

export function createMarketplaceProvider(
  providerName?: ProviderName | string
): MarketplaceProviderAdapter {
  const resolved = normalizeProviderName(
    providerName ?? getEnvMarketplaceProvider()
  )

  switch (resolved) {
    case "tmapi":
      return new TmapiProviderAdapter()
    case "otapi":
    default:
      return new OtapiProviderAdapter()
  }
}

export function listAllProviderAdapters(): {
  otapi: OtapiProviderAdapter
  tmapi: TmapiProviderAdapter
} {
  return {
    otapi: new OtapiProviderAdapter(),
    tmapi: new TmapiProviderAdapter(),
  }
}
