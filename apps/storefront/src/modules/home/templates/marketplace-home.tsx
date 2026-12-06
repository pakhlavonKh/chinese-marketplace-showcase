"use client"

import {
  MarketplaceCategory,
  MarketplaceProduct,
} from "@lib/data/marketplace"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { MarketplaceCategoryKey, MarketplaceSource } from "@lib/i18n/types"
import { MagnifyingGlass } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import MarketplaceProductCard from "@modules/marketplace/components/marketplace-product-card"
import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

const CATEGORY_CARDS: {
  slug: MarketplaceCategoryKey
  accent: string
  tagZh: string
}[] = [
  {
    slug: "electronics",
    accent: "from-indigo-500/15 to-violet-500/10 border-indigo-200/70",
    tagZh: "数码电子",
  },
  {
    slug: "clothing",
    accent: "from-sky-500/15 to-indigo-500/10 border-sky-200/70",
    tagZh: "潮流服饰",
  },
  {
    slug: "shoes",
    accent: "from-violet-500/15 to-purple-500/10 border-violet-200/70",
    tagZh: "运动鞋靴",
  },
  {
    slug: "home-kitchen",
    accent: "from-amber-500/15 to-orange-500/10 border-amber-200/70",
    tagZh: "家居厨电",
  },
  {
    slug: "accessories",
    accent: "from-emerald-500/15 to-teal-500/10 border-emerald-200/70",
    tagZh: "箱包配饰",
  },
]

const PLATFORMS: MarketplaceSource[] = [
  "taobao",
  "1688",
  "tmall",
  "pinduoduo",
  "alibaba",
]

export default function MarketplaceHome({
  popularProducts,
  categories,
  backendUnavailable = false,
}: {
  popularProducts: MarketplaceProduct[]
  categories: MarketplaceCategory[]
  backendUnavailable?: boolean
}) {
  const { t } = useMarketplaceLocale()
  const { countryCode } = useParams<{ countryCode: string }>()
  const router = useRouter()
  const [heroQuery, setHeroQuery] = useState("")

  const imageByCategory = new Map<string, string>()
  for (const prod of popularProducts) {
    if (!imageByCategory.has(prod.categorySlug) && prod.images[0]) {
      imageByCategory.set(prod.categorySlug, prod.images[0])
    }
  }
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]))
  const safeCountry = countryCode || "uz"

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = heroQuery.trim()
    if (!trimmed) {
      router.push(`/${safeCountry}/store`)
      return
    }
    router.push(`/${safeCountry}/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-indigo-50/40 to-[#F8FAFC] border-b border-slate-200/80">
        <div className="content-container py-12 md:py-20">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1 text-xs font-semibold text-indigo-700">
              {t.home.heroBadge}
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              {t.home.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {t.home.heroSubtitle}
            </p>

            {/* Main Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-2.5 max-w-2xl bg-white p-2 rounded-2xl border border-slate-200 shadow-lg shadow-indigo-950/5"
            >
              <div className="flex flex-1 items-center px-3">
                <MagnifyingGlass className="h-5 w-5 text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="search"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={t.home.heroSearchPlaceholder}
                  aria-label={t.home.heroSearchPlaceholder}
                  data-testid="hero-search-input"
                  className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none py-2"
                />
              </div>
              <Button type="submit" size="large" className="sm:px-7">
                {t.home.heroSearchCta}
              </Button>
            </form>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm font-medium text-slate-600">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                {t.home.trustRateLabel}
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-violet-600" />
                {t.home.trustDeliveryLabel}
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                {t.home.trustTransparentLabel}
              </span>
            </div>
          </div>

          {/* Supported Platforms Strip */}
          <div className="mt-10 pt-8 border-t border-slate-200/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              {t.home.platformsTitle}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {PLATFORMS.map((src) => (
                <LocalizedClientLink
                  key={src}
                  href={`/store?source=${src}`}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-indigo-300 hover:shadow-sm transition-all"
                >
                  <span className="block text-sm font-bold text-slate-900">
                    {t.sources[src].name}
                  </span>
                  <span className="block text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {t.sources[src].description}
                  </span>
                </LocalizedClientLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="content-container space-y-6" id="categories">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {t.home.categoriesTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {t.home.categoriesSubtitle}
            </p>
          </div>
          <LocalizedClientLink
            href="/categories"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 shrink-0"
          >
            {t.home.viewAllCategories}
          </LocalizedClientLink>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_CARDS.map((card) => {
            const liveThumb = imageByCategory.get(card.slug)
            const catLabelZh = categoryBySlug.get(card.slug)?.nameZh || card.tagZh
            return (
              <LocalizedClientLink
                key={card.slug}
                href={`/store?category=${card.slug}`}
                className={`group rounded-2xl border bg-gradient-to-br ${card.accent} p-4 bg-white hover:shadow-md transition-all flex flex-col justify-between gap-4`}
              >
                <div className="relative h-28 w-full rounded-xl overflow-hidden bg-[#F5F6FA] border border-white flex items-center justify-center">
                  {liveThumb ? (
                    <Image
                      src={liveThumb}
                      alt={t.categories[card.slug]}
                      fill
                      sizes="(max-width: 640px) 50vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="text-sm font-semibold tracking-wider text-indigo-700/80">
                      {catLabelZh}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                    {t.categories[card.slug]}
                  </h3>
                  <span className="text-xs text-slate-500">{catLabelZh}</span>
                </div>
              </LocalizedClientLink>
            )
          })}
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="content-container space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {t.home.popularTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {t.home.popularSubtitle}
            </p>
          </div>
          <LocalizedClientLink
            href="/store"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 shrink-0"
          >
            {t.home.viewAllProducts}
          </LocalizedClientLink>
        </div>

        {backendUnavailable || popularProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">{t.catalog.errorTitle}</p>
            <LocalizedClientLink href="/store">
              <Button variant="secondary" size="small">
                {t.home.heroBrowseCta}
              </Button>
            </LocalizedClientLink>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {popularProducts.map((product) => (
              <MarketplaceProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="content-container">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900">
              {t.home.howItWorksTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {t.home.howItWorksSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.home.steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 space-y-2.5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                  {step.number}
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="content-container space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900">
            {t.home.benefitsTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {t.home.benefitsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.home.benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
            >
              <div className="h-2 w-8 rounded-full bg-indigo-600" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {benefit.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
