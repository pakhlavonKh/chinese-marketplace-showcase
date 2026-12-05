"use client"

import {
  MarketplaceCategory,
  MarketplaceProduct,
  MarketplaceSortOption,
  searchMarketplaceProducts,
} from "@lib/data/marketplace"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { MarketplaceCategoryKey, MarketplaceSource } from "@lib/i18n/types"
import { MagnifyingGlass, XMarkMini } from "@medusajs/icons"
import { Button, clx } from "@modules/common/components/ui"
import MarketplaceProductCard from "@modules/marketplace/components/marketplace-product-card"
import { usePathname, useRouter } from "next/navigation"
import { FormEvent, useCallback, useState } from "react"

const CATEGORY_OPTIONS: MarketplaceCategoryKey[] = [
  "electronics",
  "clothing",
  "shoes",
  "home-kitchen",
  "accessories",
]

const SOURCE_OPTIONS: MarketplaceSource[] = [
  "taobao",
  "1688",
  "tmall",
  "pinduoduo",
  "alibaba",
]

export default function CatalogTemplate({
  initialProducts,
  initialTotal,
  initialCategories,
  initialQuery = "",
  initialCategory = "all",
  initialSource = "all",
  initialSort = "relevance",
  initialError = null,
}: {
  initialProducts: MarketplaceProduct[]
  initialTotal: number
  initialCategories: MarketplaceCategory[]
  initialQuery?: string
  initialCategory?: string
  initialSource?: string
  initialSort?: MarketplaceSortOption
  initialError?: string | null
}) {
  const { locale, t } = useMarketplaceLocale()
  const router = useRouter()
  const pathname = usePathname()

  const [queryInput, setQueryInput] = useState(initialQuery)
  const [appliedQuery, setAppliedQuery] = useState(initialQuery)
  const [category, setCategory] = useState(initialCategory)
  const [source, setSource] = useState(initialSource)
  const [sort, setSort] = useState<MarketplaceSortOption>(initialSort)

  const [products, setProducts] =
    useState<MarketplaceProduct[]>(initialProducts)
  const [total, setTotal] = useState(initialTotal)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError)

  const syncUrl = useCallback(
    (next: {
      q: string
      category: string
      source: string
      sort: MarketplaceSortOption
    }) => {
      const params = new URLSearchParams()
      if (next.q.trim()) params.set("q", next.q.trim())
      if (next.category !== "all") params.set("category", next.category)
      if (next.source !== "all") params.set("source", next.source)
      if (next.sort !== "relevance") params.set("sort", next.sort)

      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router]
  )

  const runSearch = useCallback(
    async (params: {
      q: string
      category: string
      source: string
      sort: MarketplaceSortOption
    }) => {
      setIsLoading(true)
      setErrorMessage(null)
      try {
        const res = await searchMarketplaceProducts({
          q: params.q,
          category: params.category,
          source: params.source,
          sort: params.sort,
          locale,
          limit: 40,
        })
        setProducts(res.products)
        setTotal(res.total)
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : t.catalog.errorTitle
        )
      } finally {
        setIsLoading(false)
      }
    },
    [locale, t.catalog.errorTitle]
  )

  const applyFilters = (next: {
    q?: string
    category?: string
    source?: string
    sort?: MarketplaceSortOption
  }) => {
    const merged = {
      q: next.q ?? appliedQuery,
      category: next.category ?? category,
      source: next.source ?? source,
      sort: next.sort ?? sort,
    }
    setAppliedQuery(merged.q)
    setCategory(merged.category)
    setSource(merged.source)
    setSort(merged.sort)
    syncUrl(merged)
    void runSearch(merged)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    applyFilters({ q: queryInput })
  }

  const handleReset = () => {
    setQueryInput("")
    applyFilters({
      q: "",
      category: "all",
      source: "all",
      sort: "relevance",
    })
  }

  const countBySlug = new Map(
    initialCategories.map((c) => [c.slug, c.productCount])
  )

  return (
    <div className="content-container py-8 md:py-10" data-testid="catalog-page">
      {/* Header & Search */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
            data-testid="store-page-title"
          >
            {appliedQuery
              ? `${t.catalog.searchResultsFor} "${appliedQuery}"`
              : t.catalog.title}
          </h1>
          <p className="text-sm text-slate-600">{t.catalog.subtitle}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full lg:max-w-md items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100"
        >
          <MagnifyingGlass className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="search"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            aria-label={t.catalog.searchPlaceholder}
            data-testid="catalog-search-input"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
          />
          {queryInput && (
            <button
              type="button"
              onClick={() => {
                setQueryInput("")
                applyFilters({ q: "" })
              }}
              aria-label={t.catalog.clearSearch}
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <XMarkMini />
            </button>
          )}
          <Button type="submit" size="small" className="ml-2 shrink-0">
            {t.nav.searchButton}
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        {/* Sidebar Filters */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 space-y-6 lg:sticky lg:top-32">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {t.catalog.filtersTitle}
            </h2>
            {(category !== "all" || source !== "all" || appliedQuery) && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                {t.catalog.resetFilters}
              </button>
            )}
          </div>

          {/* Category filter */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t.catalog.categoryFilter}
            </h3>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => applyFilters({ category: "all" })}
                className={clx(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm text-left transition-colors",
                  category === "all"
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <span>{t.catalog.allCategories}</span>
              </button>
              {CATEGORY_OPTIONS.map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => applyFilters({ category: slug })}
                  data-testid={`filter-category-${slug}`}
                  className={clx(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm text-left transition-colors",
                    category === slug
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <span>{t.categories[slug]}</span>
                  {countBySlug.has(slug) && (
                    <span className="text-xs text-slate-400">
                      {countBySlug.get(slug)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Source platform filter */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t.catalog.sourceFilter}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyFilters({ source: "all" })}
                className={clx(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  source === "all"
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                )}
              >
                {t.catalog.allSources}
              </button>
              {SOURCE_OPTIONS.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => applyFilters({ source: src })}
                  data-testid={`filter-source-${src}`}
                  className={clx(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                    source === src
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                  )}
                >
                  {t.sources[src].badge}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results area */}
        <div className="space-y-5 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="text-sm text-slate-600" data-testid="catalog-count">
              <strong className="text-slate-900">{total}</strong>{" "}
              {t.catalog.foundCount}
            </span>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-sort"
                className="text-xs font-medium text-slate-500"
              >
                {t.catalog.sortLabel}:
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) =>
                  applyFilters({
                    sort: e.target.value as MarketplaceSortOption,
                  })
                }
                data-testid="catalog-sort-select"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="relevance">{t.catalog.sortOptions.relevance}</option>
                <option value="newest">{t.catalog.sortOptions.newest}</option>
                <option value="price_asc">{t.catalog.sortOptions.priceAsc}</option>
                <option value="price_desc">
                  {t.catalog.sortOptions.priceDesc}
                </option>
              </select>
            </div>
          </div>

          {/* Content States */}
          {errorMessage ? (
            <div
              className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3"
              data-testid="catalog-error"
            >
              <h2 className="text-base font-semibold text-red-900">
                {t.catalog.errorTitle}
              </h2>
              <p className="text-sm text-red-700">{errorMessage}</p>
              <Button
                variant="secondary"
                size="small"
                onClick={() =>
                  void runSearch({ q: appliedQuery, category, source, sort })
                }
              >
                {t.catalog.errorRetry}
              </Button>
            </div>
          ) : isLoading ? (
            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-5"
              data-testid="catalog-loading"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-slate-100" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-3 w-1/3 bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-5 w-1/2 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div
              className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3"
              data-testid="catalog-empty"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {t.catalog.emptyTitle}
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                {t.catalog.emptyDescription}
              </p>
              <Button variant="secondary" size="small" onClick={handleReset}>
                {t.catalog.resetFilters}
              </Button>
            </div>
          ) : (
            <div
              className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5"
              data-testid="products-list"
            >
              {products.map((product) => (
                <MarketplaceProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
