/// <reference types="jest" />
import {
  clearInMemoryTranslationCache,
  MarketplaceTranslationService,
  type ProductTranslationPayload,
} from "../services/translation-service"

const SAMPLE_PAYLOAD: ProductTranslationPayload = {
  titleZh: "Baseus倍思 65W GaN氮化镓快充头 USB-C",
  descriptionZh: "支持PD3.0快充协议，型号CCGAN65E。",
  specifications: [{ keyZh: "功率", valueZh: "65W" }],
  variants: [
    {
      externalVariantId: "v1",
      labelZh: "曜石黑 / EU",
      options: [{ nameZh: "颜色", valueZh: "曜石黑" }],
    },
  ],
}

describe("MarketplaceTranslationService", () => {
  beforeEach(() => {
    clearInMemoryTranslationCache()
  })

  it("falls back gracefully without crashing when OPENAI_API_KEY is missing", async () => {
    const service = new MarketplaceTranslationService({ apiKey: "" })
    expect(service.isConfigured()).toBe(false)

    const res = await service.translateProduct(SAMPLE_PAYLOAD)
    expect(res.status).toBe("pending")
    expect(res.titleUz).toBe(SAMPLE_PAYLOAD.titleZh)
    expect(res.titleRu).toBe(SAMPLE_PAYLOAD.titleZh)
    expect(res.errorMessage).toContain("OPENAI_API_KEY")
  })

  it("calls OpenAI structured JSON API, preserves brand/SKU/numbers, and caches results", async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                titleUz: "Baseus 65W GaN tezkor quvvatlagich USB-C",
                descriptionUz: "PD3.0 protokoli, model CCGAN65E.",
                titleRu: "Зарядное устройство Baseus 65W GaN USB-C",
                descriptionRu: "Поддержка PD3.0, модель CCGAN65E.",
                specifications: [
                  {
                    keyZh: "功率",
                    keyUz: "Quvvat",
                    keyRu: "Мощность",
                    valueZh: "65W",
                    valueUz: "65W",
                    valueRu: "65W",
                  },
                ],
                variants: [
                  {
                    externalVariantId: "v1",
                    labelUz: "Qora / EU",
                    labelRu: "Чёрный / EU",
                    options: [
                      {
                        nameUz: "Rang",
                        nameRu: "Цвет",
                        valueUz: "Qora",
                        valueRu: "Чёрный",
                      },
                    ],
                  },
                ],
              }),
            },
          },
        ],
      }),
    })

    const cacheStore = new Map<
      string,
      { textUz: string; textRu: string; isManualOverride: boolean }
    >()

    const service = new MarketplaceTranslationService({
      apiKey: "test-key",
      fetchImpl: mockFetch as unknown as typeof fetch,
      cacheAdapter: {
        get: async (key) => cacheStore.get(key) ?? null,
        set: async (entry) => {
          cacheStore.set(entry.cacheKey, {
            textUz: entry.textUz,
            textRu: entry.textRu,
            isManualOverride: Boolean(entry.isManualOverride),
          })
        },
      },
    })

    const first = await service.translateProduct(SAMPLE_PAYLOAD)
    expect(first.status).toBe("translated")
    expect(first.cached).toBe(false)
    expect(first.titleUz).toContain("Baseus")
    expect(first.titleUz).toContain("65W")
    expect(first.descriptionRu).toContain("CCGAN65E")
    expect(mockFetch).toHaveBeenCalledTimes(1)
    expect(cacheStore.size).toBe(1)

    // Second call hits cache without calling OpenAI again
    const second = await service.translateProduct(SAMPLE_PAYLOAD)
    expect(second.cached).toBe(true)
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it("handles OpenAI HTTP errors gracefully", async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 429,
      text: async () => "rate limit exceeded",
    })

    const service = new MarketplaceTranslationService({
      apiKey: "test-key",
      fetchImpl: mockFetch as unknown as typeof fetch,
    })

    const res = await service.translateProduct(SAMPLE_PAYLOAD)
    expect(res.status).toBe("failed")
    expect(res.errorMessage).toContain("429")
    expect(res.titleUz).toBe(SAMPLE_PAYLOAD.titleZh)
  })
})
