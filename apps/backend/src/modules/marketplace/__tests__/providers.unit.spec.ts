/// <reference types="jest" />
import { OtapiProviderAdapter } from "../providers/otapi-provider"
import {
  createMarketplaceProvider,
  normalizeProviderName,
} from "../providers/registry"
import { TmapiProviderAdapter } from "../providers/tmapi-provider"

describe("Marketplace Provider Adapters", () => {
  it("normalizes provider selection and defaults to otapi", () => {
    expect(normalizeProviderName(undefined)).toBe("otapi")
    expect(normalizeProviderName("OTAPI")).toBe("otapi")
    expect(normalizeProviderName("tmapi")).toBe("tmapi")
    expect(normalizeProviderName("unknown")).toBe("otapi")

    expect(createMarketplaceProvider("otapi")).toBeInstanceOf(
      OtapiProviderAdapter
    )
    expect(createMarketplaceProvider("tmapi")).toBeInstanceOf(
      TmapiProviderAdapter
    )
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

  it("reports TMAPI upstream error details when live probe fails", async () => {
    const tmapiQuota = new TmapiProviderAdapter({
      baseUrl: "http://api.tmapi.top",
      apiKey: "ak_test_dummy",
      fetchImpl: async () =>
        new Response(
          JSON.stringify({ code: 4393, message: "insufficient quota" }),
          { status: 439, headers: { "content-type": "application/json" } }
        ),
    })

    const quotaStatus = await tmapiQuota.getProviderStatus(true)
    expect(quotaStatus.configured).toBe(true)
    expect(quotaStatus.hasApiKey).toBe(true)
    expect(quotaStatus.verified).toBe(false)
    expect(quotaStatus.message).toContain("439")
    expect(quotaStatus.message).toContain("4393")
    expect(quotaStatus.message).toContain("insufficient quota")

    const tmapiOk = new TmapiProviderAdapter({
      baseUrl: "http://api.tmapi.top",
      apiKey: "ak_live_dummy",
      fetchImpl: async () =>
        new Response(JSON.stringify({ code: 200, message: "success" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    })

    const okStatus = await tmapiOk.getProviderStatus(true)
    expect(okStatus.verified).toBe(true)
    expect(okStatus.pendingEndpoints).toEqual([])
  })

  it("maps OTAPI status, categories, search items, and full item details cleanly", async () => {
    const otapi = new OtapiProviderAdapter({
      baseUrl: "https://otapi.net/service-json",
      apiKey: "dummy-instance-key",
      fetchImpl: async (input) => {
        const url = String(input)
        if (url.includes("/GetRootCategoryInfoList")) {
          return new Response(
            JSON.stringify({
              ErrorCode: "Ok",
              CategoryInfoList: {
                Content: [{ Id: "abb-7", Name: "Mobile electronics" }],
              },
            }),
            { status: 200 }
          )
        }
        if (url.includes("/SearchItemsFrame")) {
          if (url.includes("Taobao")) {
            return new Response(
              JSON.stringify({
                ErrorCode: "AccessDenied",
                ErrorDescription: "Provider 'Taobao' requires feature 'Taobao'.",
              }),
              { status: 200 }
            )
          }
          return new Response(
            JSON.stringify({
              ErrorCode: "Ok",
              Result: {
                Items: {
                  TotalCount: 1,
                  Content: [
                    {
                      Id: "abb-1086487757790",
                      ProviderType: "Alibaba1688",
                      OriginalTitle: "无线蓝牙耳机",
                      Title: "Wireless headphones",
                      CategoryId: "abb-7",
                      MainPictureUrl: "//img.alicdn.com/main.jpg",
                      ExternalItemUrl:
                        "https://detail.1688.com/offer/1086487757790.html",
                      Price: { OriginalPrice: 38 },
                      MasterQuantity: 50,
                      PhysicalParameters: { Weight: 0.2 },
                    },
                  ],
                },
              },
            }),
            { status: 200 }
          )
        }
        return new Response(
          JSON.stringify({
            ErrorCode: "Ok",
            Result: {
              Item: {
                Id: "abb-1086487757790",
                ProviderType: "Alibaba1688",
                OriginalTitle: "无线蓝牙耳机",
                Title: "Wireless headphones",
                Description: "<div><img src='https://img.alicdn.com/a.jpg'/></div>",
                Price: { OriginalPrice: 38 },
                MasterQuantity: 50,
                MainPictureUrl: "https://img.alicdn.com/main.jpg",
                Attributes: [
                  {
                    Pid: "品牌",
                    Vid: "中性",
                    OriginalPropertyName: "品牌",
                    OriginalValue: "中性",
                    IsConfigurator: false,
                  },
                  {
                    Pid: "颜色",
                    Vid: "黑色",
                    OriginalPropertyName: "颜色",
                    OriginalValue: "黑色",
                    IsConfigurator: true,
                    ImageUrl: "https://img.alicdn.com/black.jpg",
                  },
                ],
                ConfiguredItems: [
                  {
                    Id: "cfg-1",
                    SkuId: "6141284008187",
                    Quantity: 15,
                    Configurators: [{ Pid: "颜色", Vid: "黑色" }],
                    Price: { OriginalPrice: 38 },
                  },
                ],
              },
            },
          }),
          { status: 200 }
        )
      },
    })

    const status = await otapi.getProviderStatus(true)
    expect(status.verified).toBe(true)
    expect(status.pendingEndpoints).toEqual([])

    const categories = await otapi.getCategories()
    expect(categories).toHaveLength(5)
    expect(categories.find((c) => c.slug === "electronics")?.productCount).toBe(1)

    const search = await otapi.searchProducts({ query: "耳机", limit: 10 })
    expect(search.isDemo).toBe(false)
    expect(search.provider).toBe("otapi")
    expect(search.products[0].originalTitleZh).toBe("无线蓝牙耳机")
    expect(search.products[0].source).toBe("1688")
    expect(search.products[0].images[0]).toBe("https://img.alicdn.com/main.jpg")
    expect(search.products[0].finalPriceUzs).toBeGreaterThan(0)

    const denied = await otapi.searchProducts({ source: "taobao" })
    expect(denied.products).toEqual([])
    expect(denied.disclaimer).toContain("Taobao")

    const details = await otapi.getProductDetails("abb-1086487757790")
    expect(details?.variants).toHaveLength(1)
    expect(details?.variants[0].sku).toBe("6141284008187")
    expect(details?.variants[0].options[0].valueZh).toBe("黑色")
    expect(details?.specifications[0].keyZh).toBe("品牌")
  })
})
