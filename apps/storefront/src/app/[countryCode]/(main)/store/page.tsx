import { Metadata } from "next"
import { Suspense } from "react"

import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import {
  listMarketplaceCategories,
  MarketplaceCategory,
  MarketplaceProduct,
  MarketplaceSortOption,
  searchMarketplaceProducts,
} from "@lib/data/marketplace"
import CatalogTemplate from "@modules/marketplace/templates/catalog-template"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)
  return {
    title: t.catalog.title,
    description: t.catalog.subtitle,
  }
}

export default async function StorePage(props: {
  searchParams: Promise<{
    q?: string
    category?: string
    source?: string
    sort?: MarketplaceSortOption
  }>
}) {
  const sp = await props.searchParams
  const locale = await getMarketplaceLocale()

  const q = sp.q?.trim() || ""
  const category = sp.category || "all"
  const source = sp.source || "all"
  const sort = sp.sort || "relevance"

  let initialProducts: MarketplaceProduct[] = []
  let initialTotal = 0
  let initialCategories: MarketplaceCategory[] = []
  let initialError: string | null = null

  try {
    const [searchRes, cats] = await Promise.all([
      searchMarketplaceProducts({
        q,
        category,
        source,
        sort,
        locale,
        limit: 40,
      }),
      listMarketplaceCategories(),
    ])
    initialProducts = searchRes.products
    initialTotal = searchRes.total
    initialCategories = cats
  } catch (err) {
    initialError =
      err instanceof Error ? err.message : "Marketplace API unavailable"
  }

  return (
    <Suspense fallback={<div className="content-container py-12" />}>
      <CatalogTemplate
        key={`${q}|${category}|${source}|${sort}`}
        initialProducts={initialProducts}
        initialTotal={initialTotal}
        initialCategories={initialCategories}
        initialQuery={q}
        initialCategory={category}
        initialSource={source}
        initialSort={sort}
        initialError={initialError}
      />
    </Suspense>
  )
}
