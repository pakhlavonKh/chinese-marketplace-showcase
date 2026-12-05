/// <reference types="jest" />
import { MOCK_PRODUCTS } from "../data/mock-products"
import { MockProviderAdapter } from "../providers/mock-provider"
import { OtapiProviderAdapter } from "../providers/otapi-provider"
import {
  createMarketplaceProvider,
  normalizeProviderName,
} from "../providers/registry"
import { TmapiProviderAdapter } from "../providers/tmapi-provider"

describe("Marketplace Provider Adapters", () => {
  it("normalizes provider selection and defaults to mock", () => {
    expect(normalizeProviderName(undefined)).toBe("mock")
    expect(normalizeProviderName("OTAPI")).toBe("otapi")
    expect(normalizeProviderName("tmapi")).toBe("tmapi")
    expect(normalizeProviderName("unknown")).toBe("mock")

    expect(createMarketplaceProvider("mock")).toBeInstanceOf(
      MockProviderAdapter
    )
    expect(createMarketplaceProvider("otapi")).toBeInstanceOf(
      OtapiProviderAdapter
    )
    expect(createMarketplaceProvider("tmapi")).toBeInstanceOf(
      TmapiProviderAdapter
    )
  })

  it("serves at least 15 curated demo products across all 5 categories", async () => {
    const mock = new MockProviderAdapter()
    const res = await mock.searchProducts({ limit: 50 })

    expect(MOCK_PRODUCTS.length).toBeGreaterThanOrEqual(15)
    expect(res.total).toBe(MOCK_PRODUCTS.length)
    expect(res.isDemo).toBe(true)
    expect(res.provider).toBe("mock")

    const categories = await mock.getCategories()
    const slugs = categories.map((c) => c.slug).sort()
    expect(slugs).toEqual([
      "accessories",
      "clothing",
      "electronics",
      "home-kitchen",
      "shoes",
    ])
    for (const cat of categories) {
      expect(cat.productCount).toBeGreaterThan(0)
    }
  })

  it("filters mock products by category, source, query, and sorts by price", async () => {
    const mock = new MockProviderAdapter()

    const elec = await mock.searchProducts({
      category: "electronics",
      sort: "price_asc",
    })
    expect(elec.products.length).toBeGreaterThan(0)
    expect(elec.products.every((p) => p.categorySlug === "electronics")).toBe(
      true
    )
    for (let i = 1; i < elec.products.length; i++) {
      expect(elec.products[i].finalPriceUzs).toBeGreaterThanOrEqual(
        elec.products[i - 1].finalPriceUzs
      )
    }

    const bySource = await mock.searchProducts({ source: "1688" })
    expect(bySource.products.length).toBeGreaterThan(0)
    expect(bySource.products.every((p) => p.source === "1688")).toBe(true)

    const byQuery = await mock.searchProducts({ query: "Baseus" })
    expect(byQuery.products.length).toBe(1)
    expect(byQuery.products[0].originalTitleZh).toContain("Baseus")
  })

  it("reports unconfigured status honestly for OTAPI and TMAPI without credentials", async () => {
    const otapi = new OtapiProviderAdapter({ baseUrl: "", apiKey: "" })
    const otapiStatus = await otapi.getProviderStatus(false)
    expect(otapiStatus.configured).toBe(false)
    expect(otapiStatus.mode).toBe("unconfigured")
    expect(otapiStatus.pendingEndpoints.length).toBeGreaterThan(0)
    await expect(otapi.searchProducts({ query: "shoes" })).rejects.toThrow()

    const tmapi = new TmapiProviderAdapter({ baseUrl: "", apiKey: "" })
    const tmapiStatus = await tmapi.getProviderStatus(false)
    expect(tmapiStatus.configured).toBe(false)
    expect(tmapiStatus.mode).toBe("unconfigured")
    expect(tmapiStatus.pendingEndpoints.length).toBeGreaterThan(0)
    await expect(tmapi.searchProducts({ query: "shoes" })).rejects.toThrow()
  })
})
