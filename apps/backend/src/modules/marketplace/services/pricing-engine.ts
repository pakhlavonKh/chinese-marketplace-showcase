import type { PricingBreakdown, PricingConfigInput } from "../types"

export const DEFAULT_PRICING_CONFIG: PricingConfigInput = {
  cnyToUzsRate: 1800,
  chinaDomesticShippingCny: 12,
  serviceFeePercent: 8,
  shippingEstimatePerKgUzs: 65000,
  defaultWeightKg: 0.5,
  customsEstimatePercent: 5,
  currencyBufferPercent: 2,
  businessMarginPercent: 12,
}

function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) {
    return fallback
  }
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

export function getEnvPricingConfig(): PricingConfigInput {
  return {
    cnyToUzsRate: parsePositiveNumber(
      process.env.CNY_TO_UZS_RATE,
      DEFAULT_PRICING_CONFIG.cnyToUzsRate
    ),
    chinaDomesticShippingCny: parsePositiveNumber(
      process.env.CHINA_DOMESTIC_SHIPPING_CNY,
      DEFAULT_PRICING_CONFIG.chinaDomesticShippingCny
    ),
    serviceFeePercent: parsePositiveNumber(
      process.env.SERVICE_FEE_PERCENT,
      DEFAULT_PRICING_CONFIG.serviceFeePercent
    ),
    shippingEstimatePerKgUzs: parsePositiveNumber(
      process.env.SHIPPING_ESTIMATE_PER_KG,
      DEFAULT_PRICING_CONFIG.shippingEstimatePerKgUzs
    ),
    defaultWeightKg: parsePositiveNumber(
      process.env.DEFAULT_PRODUCT_WEIGHT_KG,
      DEFAULT_PRICING_CONFIG.defaultWeightKg
    ),
    customsEstimatePercent: parsePositiveNumber(
      process.env.CUSTOMS_ESTIMATE_PERCENT,
      DEFAULT_PRICING_CONFIG.customsEstimatePercent
    ),
    currencyBufferPercent: parsePositiveNumber(
      process.env.CURRENCY_BUFFER_PERCENT,
      DEFAULT_PRICING_CONFIG.currencyBufferPercent
    ),
    businessMarginPercent: parsePositiveNumber(
      process.env.BUSINESS_MARGIN_PERCENT,
      DEFAULT_PRICING_CONFIG.businessMarginPercent
    ),
  }
}

export const PRICING_DISCLAIMER_UZ =
  "Xalqaro yetkazib berish va bojxona to'lovlari namunaviy taxmin sifatida hisoblangan va rasmiy bojxona deklaratsiyasi hisoblanmaydi."

export const PRICING_DISCLAIMER_RU =
  "Международная доставка и таможенные сборы рассчитаны как ориентировочная оценка и не являются юридически подтверждённым таможенным тарифом."

/**
 * Calculates final cross-border UZS price from CNY source price:
 * Final price =
 *   CNY product price * exchange rate
 *   + China domestic shipping
 *   + service fee
 *   + estimated international shipping
 *   + estimated customs charges
 *   + currency buffer
 *   + business margin
 */
export function calculateCrossBorderPrice(
  priceCny: number,
  weightKg: number | null | undefined,
  configInput?: Partial<PricingConfigInput>
): PricingBreakdown {
  const config: PricingConfigInput = {
    ...getEnvPricingConfig(),
    ...configInput,
  }

  const safePriceCny = Math.max(0, Number.isFinite(priceCny) ? priceCny : 0)
  const effectiveWeightKg =
    typeof weightKg === "number" && Number.isFinite(weightKg) && weightKg > 0
      ? weightKg
      : config.defaultWeightKg

  const convertedPriceUzs = Math.round(safePriceCny * config.cnyToUzsRate)
  const chinaDomesticShippingUzs = Math.round(
    config.chinaDomesticShippingCny * config.cnyToUzsRate
  )
  const serviceFeeUzs = Math.round(
    convertedPriceUzs * (config.serviceFeePercent / 100)
  )
  const estimatedInternationalShippingUzs = Math.round(
    effectiveWeightKg * config.shippingEstimatePerKgUzs
  )
  const estimatedCustomsUzs = Math.round(
    convertedPriceUzs * (config.customsEstimatePercent / 100)
  )
  const currencyBufferUzs = Math.round(
    convertedPriceUzs * (config.currencyBufferPercent / 100)
  )

  const subtotalBeforeMargin =
    convertedPriceUzs +
    chinaDomesticShippingUzs +
    serviceFeeUzs +
    estimatedInternationalShippingUzs +
    estimatedCustomsUzs +
    currencyBufferUzs

  const businessMarginUzs = Math.round(
    subtotalBeforeMargin * (config.businessMarginPercent / 100)
  )

  const finalPriceUzs = subtotalBeforeMargin + businessMarginUzs

  return {
    originalPriceCny: safePriceCny,
    exchangeRate: config.cnyToUzsRate,
    convertedPriceUzs,
    chinaDomesticShippingCny: config.chinaDomesticShippingCny,
    chinaDomesticShippingUzs,
    serviceFeePercent: config.serviceFeePercent,
    serviceFeeUzs,
    weightKg: effectiveWeightKg,
    shippingEstimatePerKgUzs: config.shippingEstimatePerKgUzs,
    estimatedInternationalShippingUzs,
    customsEstimatePercent: config.customsEstimatePercent,
    estimatedCustomsUzs,
    currencyBufferPercent: config.currencyBufferPercent,
    currencyBufferUzs,
    businessMarginPercent: config.businessMarginPercent,
    businessMarginUzs,
    finalPriceUzs,
    isEstimate: true,
    disclaimerUz: PRICING_DISCLAIMER_UZ,
    disclaimerRu: PRICING_DISCLAIMER_RU,
  }
}
