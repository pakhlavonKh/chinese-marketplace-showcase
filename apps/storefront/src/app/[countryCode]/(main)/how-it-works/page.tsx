import { Metadata } from "next"

import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import { MarketplaceSource } from "@lib/i18n/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"

const PLATFORMS: MarketplaceSource[] = [
  "taobao",
  "1688",
  "tmall",
  "pinduoduo",
  "alibaba",
]

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)
  return {
    title: t.howItWorksPage.title,
    description: t.howItWorksPage.subtitle,
  }
}

export default async function HowItWorksPage() {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)

  return (
    <div className="content-container py-10 md:py-14 space-y-12">
      <div className="max-w-3xl space-y-4">
        <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-700">
          {t.howItWorksPage.badge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          {t.howItWorksPage.title}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          {t.howItWorksPage.subtitle}
        </p>
      </div>

      {/* Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {t.home.steps.map((step) => (
          <div
            key={step.number}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white">
              {step.number}
            </span>
            <h2 className="text-base font-bold text-slate-900">{step.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {step.description}
            </p>
          </div>
        ))}
      </div>

      {/* Pricing Formula & Disclaimer */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900">
            {t.howItWorksPage.pricingFormulaTitle}
          </h2>
          <p className="text-sm text-slate-600">
            {t.howItWorksPage.pricingFormulaSubtitle}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 font-mono text-xs sm:text-sm text-slate-800 leading-relaxed">
          UZS = (CNY × Rate) + China Domestic Shipping + Service Fee +
          Estimated International Shipping + Estimated Customs + Currency Buffer
          + Margin
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1">
          <h3 className="text-sm font-bold text-amber-900">
            {t.howItWorksPage.customsNoticeTitle}
          </h3>
          <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
            {t.howItWorksPage.customsNoticeBody}
          </p>
        </div>
      </div>

      {/* Platforms */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          {t.howItWorksPage.platformsSectionTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PLATFORMS.map((src) => (
            <div
              key={src}
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-slate-900">
                {t.sources[src].name}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.sources[src].description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <LocalizedClientLink href="/store">
          <Button size="large">{t.howItWorksPage.ctaBrowse}</Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}
