"use client"

import { MarketplacePricingBreakdown } from "@lib/data/marketplace"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { formatCny, formatUzs } from "@lib/util/money"

export default function PricingBreakdownCard({
  breakdown,
  quantity = 1,
}: {
  breakdown: MarketplacePricingBreakdown
  quantity?: number
}) {
  const { locale, t } = useMarketplaceLocale()
  const mult = Math.max(1, quantity)

  const rows = [
    {
      label: t.product.originalCnyPrice,
      value: formatCny(breakdown.originalPriceCny * mult),
      hint: `1 CNY = ${formatUzs(breakdown.exchangeRate, locale)}`,
    },
    {
      label: t.product.convertedUzsPrice,
      value: formatUzs(breakdown.convertedPriceUzs * mult, locale),
    },
    {
      label: t.product.chinaDomesticShipping,
      value: formatUzs(breakdown.chinaDomesticShippingUzs * mult, locale),
      hint: `¥${breakdown.chinaDomesticShippingCny} CNY`,
    },
    {
      label: `${t.product.serviceFee} (${breakdown.serviceFeePercent}%)`,
      value: formatUzs(breakdown.serviceFeeUzs * mult, locale),
    },
    {
      label: `${t.product.estimatedIntlShipping} (${(
        breakdown.weightKg * mult
      ).toFixed(2)} kg)`,
      value: formatUzs(
        breakdown.estimatedInternationalShippingUzs * mult,
        locale
      ),
    },
    {
      label: `${t.product.estimatedCustoms} (${breakdown.customsEstimatePercent}%)`,
      value: formatUzs(breakdown.estimatedCustomsUzs * mult, locale),
    },
    {
      label: `${t.product.currencyBuffer} (${breakdown.currencyBufferPercent}%)`,
      value: formatUzs(breakdown.currencyBufferUzs * mult, locale),
    },
    {
      label: `${t.product.businessMargin} (${breakdown.businessMarginPercent}%)`,
      value: formatUzs(breakdown.businessMarginUzs * mult, locale),
    },
  ]

  return (
    <div
      className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
      data-testid="pricing-breakdown-card"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">
          {t.product.pricingCardTitle}
        </h3>
        <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
          {t.product.pricingEstimateBadge}
        </span>
      </div>

      <dl className="space-y-2.5 text-xs sm:text-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-4 text-slate-600"
          >
            <dt>
              <span>{row.label}</span>
              {row.hint && (
                <span className="block text-[11px] text-slate-400">
                  {row.hint}
                </span>
              )}
            </dt>
            <dd className="font-medium text-slate-900 shrink-0">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
        <span className="text-sm font-bold text-slate-900">
          {t.product.estimatedFinalPrice}
        </span>
        <span className="text-lg font-extrabold text-indigo-700">
          {formatUzs(breakdown.finalPriceUzs * mult, locale)}
        </span>
      </div>

      <p className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-xs text-amber-900 leading-relaxed">
        {locale === "ru" ? breakdown.disclaimerRu : breakdown.disclaimerUz}
      </p>
    </div>
  )
}
