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

type Props = {
  searchParams: Promise<{
    q?: string | string[]
    category?: string
    source?: string
    sort?: MarketplaceSortOption
  }>
}

const getParam = (value?: string | string[]) =>
  (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const sp = await props.searchParams
  const query = getParam(sp.q)
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)

  return {
    title: query ? `${t.catalog.searchResultsFor} "${query}"` : t.catalog.searchTitle,
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const sp = await props.searchParams
  const locale = await getMarketplaceLocale()

  const q = getParam(sp.q)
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
