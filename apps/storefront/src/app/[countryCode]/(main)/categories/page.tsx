import { Metadata } from "next"
import Image from "next/image"

import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import { MarketplaceCategoryKey } from "@lib/i18n/types"
import {
  listMarketplaceCategories,
  searchMarketplaceProducts,
} from "@lib/data/marketplace"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)
  return {
    title: t.catalog.categoriesPageTitle,
    description: t.catalog.categoriesPageSubtitle,
  }
}

export default async function CategoriesIndexPage() {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)
  const [categories, searchRes] = await Promise.all([
    listMarketplaceCategories(),
    searchMarketplaceProducts({ limit: 25, locale }).catch(() => ({
      products: [],
    })),
  ])

  const imageByCategory = new Map<string, string>()
  for (const prod of searchRes.products) {
    if (!imageByCategory.has(prod.categorySlug) && prod.images[0]) {
      imageByCategory.set(prod.categorySlug, prod.images[0])
    }
  }

  const fallbackSlugs: MarketplaceCategoryKey[] = [
    "electronics",
    "clothing",
    "shoes",
    "home-kitchen",
    "accessories",
  ]

  const items =
    categories.length > 0
      ? categories
      : fallbackSlugs.map((slug) => ({
          slug,
          nameZh: "",
          nameUz: getDictionary("uz").categories[slug],
          nameRu: getDictionary("ru").categories[slug],
          descriptionUz: "",
          descriptionRu: "",
          productCount: 0,
        }))

  return (
    <div className="content-container py-10 space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">
          {t.catalog.categoriesPageTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {t.catalog.categoriesPageSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((cat) => {
          const title = locale === "ru" ? cat.nameRu : cat.nameUz
          const desc = locale === "ru" ? cat.descriptionRu : cat.descriptionUz
          const liveImage = imageByCategory.get(cat.slug)
          return (
            <LocalizedClientLink
              key={cat.slug}
              href={`/store?category=${cat.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-indigo-300 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-52 w-full bg-gradient-to-br from-indigo-50 via-white to-violet-50 flex items-center justify-center">
                {liveImage ? (
                  <Image
                    src={liveImage}
                    alt={title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-2xl font-bold tracking-wide text-indigo-700/70">
                    {cat.nameZh || title}
                  </span>
                )}
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                    {title}
                  </h2>
                  {cat.nameZh && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                      {cat.nameZh}
                    </span>
                  )}
                </div>
                {desc && <p className="text-sm text-slate-600">{desc}</p>}
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>
    </div>
  )
}
