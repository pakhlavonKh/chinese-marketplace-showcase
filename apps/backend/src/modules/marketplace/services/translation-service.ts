import { createHash } from "crypto"
import type { TranslationStatus } from "../types"

export interface TranslationSpecInput {
  keyZh: string
  valueZh: string
}

export interface TranslationVariantInput {
  externalVariantId: string
  labelZh: string
  options: {
    nameZh: string
    valueZh: string
  }[]
}

export interface ProductTranslationPayload {
  titleZh: string
  descriptionZh: string
  specifications: TranslationSpecInput[]
  variants: TranslationVariantInput[]
}

export interface TranslatedProductOutput {
  titleUz: string
  descriptionUz: string
  titleRu: string
  descriptionRu: string
  specifications: {
    keyZh: string
    keyUz: string
    keyRu: string
    valueZh: string
    valueUz: string
    valueRu: string
  }[]
  variants: {
    externalVariantId: string
    labelUz: string
    labelRu: string
    options: {
      nameUz: string
      nameRu: string
      valueUz: string
      valueRu: string
    }[]
  }[]
  status: TranslationStatus
  provider: string
  cached: boolean
  errorMessage?: string
}

export interface TranslationCacheAdapter {
  get(
    cacheKey: string
  ): Promise<{ textUz: string; textRu: string; isManualOverride: boolean } | null>
  set(entry: {
    cacheKey: string
    sourceText: string
    textUz: string
    textRu: string
    provider: string
    isManualOverride?: boolean
  }): Promise<void>
}

const inMemoryTranslationCache = new Map<
  string,
  { output: TranslatedProductOutput; cachedAt: number }
>()

export function computeTranslationCacheKey(
  payload: ProductTranslationPayload
): string {
  return createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex")
}

export function clearInMemoryTranslationCache(): void {
  inMemoryTranslationCache.clear()
}

export class MarketplaceTranslationService {
  private readonly apiKey: string | undefined
  private readonly model: string
  private readonly fetchImpl: typeof fetch
  private readonly cacheAdapter?: TranslationCacheAdapter

  constructor(options?: {
    apiKey?: string
    model?: string
    fetchImpl?: typeof fetch
    cacheAdapter?: TranslationCacheAdapter
  }) {
    this.apiKey = options?.apiKey ?? process.env.OPENAI_API_KEY
    this.model = options?.model ?? process.env.OPENAI_TRANSLATION_MODEL ?? "gpt-4o-mini"
    this.fetchImpl = options?.fetchImpl ?? fetch
    this.cacheAdapter = options?.cacheAdapter
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0)
  }

  public async translateProduct(
    payload: ProductTranslationPayload
  ): Promise<TranslatedProductOutput> {
    const cacheKey = computeTranslationCacheKey(payload)

    const memHit = inMemoryTranslationCache.get(cacheKey)
    if (memHit) {
      return {
        ...memHit.output,
        cached: true,
      }
    }

    if (this.cacheAdapter) {
      try {
        const dbHit = await this.cacheAdapter.get(cacheKey)
        if (dbHit) {
          const parsedUz = JSON.parse(dbHit.textUz) as Partial<TranslatedProductOutput>
          const parsedRu = JSON.parse(dbHit.textRu) as Partial<TranslatedProductOutput>
          const reconstructed: TranslatedProductOutput = {
            titleUz: parsedUz.titleUz || payload.titleZh,
            descriptionUz: parsedUz.descriptionUz || payload.descriptionZh,
            titleRu: parsedRu.titleRu || payload.titleZh,
            descriptionRu: parsedRu.descriptionRu || payload.descriptionZh,
            specifications:
              parsedUz.specifications ||
              payload.specifications.map((spec) => ({
                keyZh: spec.keyZh,
                keyUz: spec.keyZh,
                keyRu: spec.keyZh,
                valueZh: spec.valueZh,
                valueUz: spec.valueZh,
                valueRu: spec.valueZh,
              })),
            variants:
              parsedUz.variants ||
              payload.variants.map((variant) => ({
                externalVariantId: variant.externalVariantId,
                labelUz: variant.labelZh,
                labelRu: variant.labelZh,
                options: variant.options.map((opt) => ({
                  nameUz: opt.nameZh,
                  nameRu: opt.nameZh,
                  valueUz: opt.valueZh,
                  valueRu: opt.valueZh,
                })),
              })),
            status: dbHit.isManualOverride ? "manual" : "translated",
            provider: dbHit.isManualOverride ? "manual" : "openai",
            cached: true,
          }
          inMemoryTranslationCache.set(cacheKey, {
            output: reconstructed,
            cachedAt: Date.now(),
          })
          return reconstructed
        }
      } catch {
        // Cache read errors should not abort translation
      }
    }

    if (!this.isConfigured()) {
      return this.buildFallbackOutput(
        payload,
        "pending",
        "OPENAI_API_KEY is not configured"
      )
    }

    try {
      const response = await this.fetchImpl(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: this.model,
            temperature: 0.2,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: [
                  "You are a senior e-commerce localization translator for a China to Uzbekistan cross-border marketplace.",
                  "Translate Chinese (zh-CN) product data into natural commercial Uzbek (Latin script, e.g. O'zbekcha) and Russian.",
                  "CRITICAL RULES:",
                  "1. Preserve ALL brand names, SKU IDs, model numbers, technical standards (USB-C, ANC, Bluetooth 5.3, GTX, 65W, IP68), and numerical values/units accurately.",
                  "2. Do not invent product specs or claims not present in the Chinese source.",
                  "3. Return strictly valid JSON with keys: titleUz, descriptionUz, titleRu, descriptionRu, specifications (array of { keyZh, keyUz, keyRu, valueZh, valueUz, valueRu }), variants (array of { externalVariantId, labelUz, labelRu, options: [{ nameUz, nameRu, valueUz, valueRu }] }).",
                ].join("\n"),
              },
              {
                role: "user",
                content: JSON.stringify(payload),
              },
            ],
          }),
        }
      )

      if (!response.ok) {
        const text = await response.text().catch(() => "")
        return this.buildFallbackOutput(
          payload,
          "failed",
          `OpenAI API returned ${response.status}: ${text.slice(0, 200)}`
        )
      }

      const json = (await response.json()) as {
        choices?: { message?: { content?: string | null } }[]
      }
      const content = json.choices?.[0]?.message?.content
      if (!content) {
        return this.buildFallbackOutput(
          payload,
          "failed",
          "OpenAI API returned empty completion content"
        )
      }

      const parsed = JSON.parse(content) as Partial<TranslatedProductOutput>
      const result: TranslatedProductOutput = {
        titleUz: parsed.titleUz?.trim() || payload.titleZh,
        descriptionUz: parsed.descriptionUz?.trim() || payload.descriptionZh,
        titleRu: parsed.titleRu?.trim() || payload.titleZh,
        descriptionRu: parsed.descriptionRu?.trim() || payload.descriptionZh,
        specifications: payload.specifications.map((spec, idx) => {
          const translated = parsed.specifications?.[idx]
          return {
            keyZh: spec.keyZh,
            keyUz: translated?.keyUz?.trim() || spec.keyZh,
            keyRu: translated?.keyRu?.trim() || spec.keyZh,
            valueZh: spec.valueZh,
            valueUz: translated?.valueUz?.trim() || spec.valueZh,
            valueRu: translated?.valueRu?.trim() || spec.valueZh,
          }
        }),
        variants: payload.variants.map((variant, vIdx) => {
          const translatedVariant = parsed.variants?.[vIdx]
          return {
            externalVariantId: variant.externalVariantId,
            labelUz: translatedVariant?.labelUz?.trim() || variant.labelZh,
            labelRu: translatedVariant?.labelRu?.trim() || variant.labelZh,
            options: variant.options.map((opt, oIdx) => {
              const translatedOpt = translatedVariant?.options?.[oIdx]
              return {
                nameUz: translatedOpt?.nameUz?.trim() || opt.nameZh,
                nameRu: translatedOpt?.nameRu?.trim() || opt.nameZh,
                valueUz: translatedOpt?.valueUz?.trim() || opt.valueZh,
                valueRu: translatedOpt?.valueRu?.trim() || opt.valueZh,
              }
            }),
          }
        }),
        status: "translated",
        provider: "openai",
        cached: false,
      }

      inMemoryTranslationCache.set(cacheKey, {
        output: result,
        cachedAt: Date.now(),
      })

      if (this.cacheAdapter) {
        await this.cacheAdapter
          .set({
            cacheKey,
            sourceText: payload.titleZh,
            textUz: JSON.stringify({
              titleUz: result.titleUz,
              descriptionUz: result.descriptionUz,
              specifications: result.specifications,
              variants: result.variants,
            }),
            textRu: JSON.stringify({
              titleRu: result.titleRu,
              descriptionRu: result.descriptionRu,
            }),
            provider: "openai",
            isManualOverride: false,
          })
          .catch(() => {})
      }

      return result
    } catch (err) {
      return this.buildFallbackOutput(
        payload,
        "failed",
        err instanceof Error ? err.message : "Translation request failed"
      )
    }
  }

  private buildFallbackOutput(
    payload: ProductTranslationPayload,
    status: TranslationStatus,
    errorMessage: string
  ): TranslatedProductOutput {
    return {
      titleUz: payload.titleZh,
      descriptionUz: payload.descriptionZh,
      titleRu: payload.titleZh,
      descriptionRu: payload.descriptionZh,
      specifications: payload.specifications.map((spec) => ({
        keyZh: spec.keyZh,
        keyUz: spec.keyZh,
        keyRu: spec.keyZh,
        valueZh: spec.valueZh,
        valueUz: spec.valueZh,
        valueRu: spec.valueZh,
      })),
      variants: payload.variants.map((variant) => ({
        externalVariantId: variant.externalVariantId,
        labelUz: variant.labelZh,
        labelRu: variant.labelZh,
        options: variant.options.map((opt) => ({
          nameUz: opt.nameZh,
          nameRu: opt.nameZh,
          valueUz: opt.valueZh,
          valueRu: opt.valueZh,
        })),
      })),
      status,
      provider: "fallback",
      cached: false,
      errorMessage,
    }
  }
}
