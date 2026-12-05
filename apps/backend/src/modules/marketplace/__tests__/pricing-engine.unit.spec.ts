/// <reference types="jest" />
import {
  calculateCrossBorderPrice,
  DEFAULT_PRICING_CONFIG,
  PRICING_DISCLAIMER_RU,
  PRICING_DISCLAIMER_UZ,
} from "../services/pricing-engine"

describe("Pricing Engine", () => {
  it("calculates final UZS selling price using all cross-border components", () => {
    const breakdown = calculateCrossBorderPrice(100, 1.0, {
      cnyToUzsRate: 1800,
      chinaDomesticShippingCny: 10,
      serviceFeePercent: 8,
      shippingEstimatePerKgUzs: 60000,
      defaultWeightKg: 0.5,
      customsEstimatePercent: 5,
      currencyBufferPercent: 2,
      businessMarginPercent: 10,
    })

    // 100 * 1800 = 180,000
    expect(breakdown.convertedPriceUzs).toBe(180000)
    // 10 * 1800 = 18,000
    expect(breakdown.chinaDomesticShippingUzs).toBe(18000)
    // 8% of 180,000 = 14,400
    expect(breakdown.serviceFeeUzs).toBe(14400)
    // 1.0 kg * 60,000 = 60,000
    expect(breakdown.estimatedInternationalShippingUzs).toBe(60000)
    // 5% of 180,000 = 9,000
    expect(breakdown.estimatedCustomsUzs).toBe(9000)
    // 2% of 180,000 = 3,600
    expect(breakdown.currencyBufferUzs).toBe(3600)

    const subtotal = 180000 + 18000 + 14400 + 60000 + 9000 + 3600 // 285,000
    // 10% of 285,000 = 28,500
    expect(breakdown.businessMarginUzs).toBe(28500)
    expect(breakdown.finalPriceUzs).toBe(subtotal + 28500)
    expect(breakdown.isEstimate).toBe(true)
    expect(breakdown.disclaimerUz).toBe(PRICING_DISCLAIMER_UZ)
    expect(breakdown.disclaimerRu).toBe(PRICING_DISCLAIMER_RU)
  })

  it("falls back to defaultWeightKg when weightKg is null or zero", () => {
    const breakdown = calculateCrossBorderPrice(50, null, {
      ...DEFAULT_PRICING_CONFIG,
      defaultWeightKg: 0.6,
      shippingEstimatePerKgUzs: 50000,
    })

    expect(breakdown.weightKg).toBe(0.6)
    expect(breakdown.estimatedInternationalShippingUzs).toBe(30000)
  })

  it("clamps negative input price safely to zero product base", () => {
    const breakdown = calculateCrossBorderPrice(-20, 0.5)
    expect(breakdown.originalPriceCny).toBe(0)
    expect(breakdown.convertedPriceUzs).toBe(0)
  })
})
