import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import {
  getLocalizedProductDescription,
  getLocalizedProductTitle,
  getMarketplaceProduct,
  searchMarketplaceProducts,
} from "@lib/data/marketplace"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { STORE_NAME } from "@lib/util/site"
import ProductDetailTemplate from "@modules/marketplace/templates/product-detail-template"
import ProductTemplate from "@modules/products/templates"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { handle } = await props.params
  const locale = await getMarketplaceLocale()
  const mpProduct = await getMarketplaceProduct(handle)

  if (mpProduct) {
    const title = getLocalizedProductTitle(mpProduct, locale)
    const description = getLocalizedProductDescription(mpProduct, locale)
    return {
      title: `${title} | ${STORE_NAME}`,
      description,
      openGraph: {
        title: `${title} | ${STORE_NAME}`,
        description,
        images: mpProduct.images[0] ? [mpProduct.images[0]] : [],
      },
    }
  }

  return {
    title: `${handle} | ${STORE_NAME}`,
    description: getDictionary(locale).brand.tagline,
  }
}

export default async function ProductPage(props: Props) {
  const { countryCode, handle } = await props.params
  const locale = await getMarketplaceLocale()

  const [region, mpProduct] = await Promise.all([
    getRegion(countryCode),
    getMarketplaceProduct(handle),
  ])

  if (!region) {
    notFound()
  }

  const medusaProduct = await listProducts({
    countryCode,
    queryParams: { handle },
  })
    .then(({ response }) => response.products[0] ?? null)
    .catch(() => null)

  if (mpProduct) {
    const relatedRes = await searchMarketplaceProducts({
      category: mpProduct.categorySlug,
      locale,
      limit: 5,
    }).catch(() => ({ products: [] }))

    const relatedProducts = relatedRes.products
      .filter((p) => p.id !== mpProduct.id)
      .slice(0, 4)

    return (
      <ProductDetailTemplate
        product={mpProduct}
        medusaProduct={medusaProduct}
        relatedProducts={relatedProducts}
        countryCode={countryCode}
      />
    )
  }

  if (!medusaProduct) {
    notFound()
  }

  return (
    <ProductTemplate
      product={medusaProduct}
      region={region}
      countryCode={countryCode}
    />
  )
}
