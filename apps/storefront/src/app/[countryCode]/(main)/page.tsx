import { Metadata } from "next"

import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import {
  listMarketplaceCategories,
  MarketplaceCategory,
  MarketplaceProduct,
  searchMarketplaceProducts,
} from "@lib/data/marketplace"
import { listRegions } from "@lib/data/regions"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import MarketplaceHome from "@modules/home/templates/marketplace-home"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions, locale] = await Promise.all([
    getSiteOrigin(),
    listRegions(),
    getMarketplaceLocale(),
  ])
  const t = getDictionary(locale)

  return {
    title: `${STORE_NAME} — ${t.brand.tagline}`,
    description: t.home.heroSubtitle,
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `uz-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const locale = await getMarketplaceLocale()

  let popularProducts: MarketplaceProduct[] = []
  let categories: MarketplaceCategory[] = []
  let backendUnavailable = false

  try {
    const [searchRes, cats] = await Promise.all([
      searchMarketplaceProducts({ limit: 8, locale }),
      listMarketplaceCategories(),
    ])
    popularProducts = searchRes.products
    categories = cats
  } catch {
    backendUnavailable = true
  }

  const origin = await getSiteOrigin()
  const homeUrl = `${origin}/${countryCode}`
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <MarketplaceHome
        popularProducts={popularProducts}
        categories={categories}
        backendUnavailable={backendUnavailable}
      />
    </>
  )
}
