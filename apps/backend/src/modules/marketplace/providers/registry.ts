import type { ProviderName } from "../types"
import { MockProviderAdapter } from "./mock-provider"
import { OtapiProviderAdapter } from "./otapi-provider"
import { TmapiProviderAdapter } from "./tmapi-provider"
import type { MarketplaceProviderAdapter } from "./types"

export function normalizeProviderName(value?: string | null): ProviderName {
  const lower = (value ?? "").trim().toLowerCase()
  if (lower === "otapi") {
    return "otapi"
  }
  if (lower === "tmapi") {
    return "tmapi"
  }
  return "mock"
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
    case "otapi":
      return new OtapiProviderAdapter()
    case "tmapi":
      return new TmapiProviderAdapter()
    case "mock":
    default:
      return new MockProviderAdapter()
  }
}

export function listAllProviderAdapters(): {
  mock: MockProviderAdapter
  otapi: OtapiProviderAdapter
  tmapi: TmapiProviderAdapter
} {
  return {
    mock: new MockProviderAdapter(),
    otapi: new OtapiProviderAdapter(),
    tmapi: new TmapiProviderAdapter(),
  }
}
