import { Metadata } from "next"
import Image from "next/image"

import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import { MarketplaceCategoryKey } from "@lib/i18n/types"
import { listMarketplaceCategories } from "@lib/data/marketplace"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const CATEGORY_VISUALS: Record<MarketplaceCategoryKey, string> = {
  electronics: "/images/products/earbuds-anc.jpg",
  clothing: "/images/products/windbreaker-jacket.jpg",
  shoes: "/images/products/running-sneakers.jpg",
  "home-kitchen": "/images/products/espresso-maker.jpg",
  accessories: "/images/products/laptop-backpack.jpg",
}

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
  const categories = await listMarketplaceCategories()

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
          const image = CATEGORY_VISUALS[cat.slug] ?? CATEGORY_VISUALS.electronics
          return (
            <LocalizedClientLink
              key={cat.slug}
              href={`/store?category=${cat.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-indigo-300 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-52 w-full bg-[#F5F6FA]">
                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                    {title}
                  </h2>
                  {cat.productCount > 0 && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {cat.productCount}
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
