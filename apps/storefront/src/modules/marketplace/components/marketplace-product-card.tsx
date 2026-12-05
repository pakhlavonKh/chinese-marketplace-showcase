"use client"

import {
  getLocalizedProductTitle,
  MarketplaceProduct,
} from "@lib/data/marketplace"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { MarketplaceSource } from "@lib/i18n/types"
import { formatCny, formatUzs } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"

const SOURCE_STYLES: Record<MarketplaceSource, string> = {
  taobao: "bg-orange-50 text-orange-700 border-orange-200",
  "1688": "bg-amber-50 text-amber-800 border-amber-200",
  tmall: "bg-rose-50 text-rose-700 border-rose-200",
  pinduoduo: "bg-red-50 text-red-700 border-red-200",
  alibaba: "bg-indigo-50 text-indigo-700 border-indigo-200",
}

export default function MarketplaceProductCard({
  product,
}: {
  product: MarketplaceProduct
}) {
  const { locale, t } = useMarketplaceLocale()
  const title = getLocalizedProductTitle(product, locale)
  const handle = product.medusaHandle || product.id
  const primaryImage = product.images[0]

  return (
    <LocalizedClientLink
      href={`/products/${handle}`}
      className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-indigo-300 transition-all duration-200"
      data-testid="marketplace-product-card"
    >
      <div className="relative aspect-[4/4] w-full bg-[#F5F6FA] overflow-hidden">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
            No image
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={clx(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs",
              SOURCE_STYLES[product.source]
            )}
          >
            {t.sources[product.source].badge}
          </span>
        </div>

        {product.isDemo && (
          <span className="absolute top-3 right-3 rounded-full bg-white/90 border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600 backdrop-blur-xs">
            {t.catalog.demoDataBadge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div className="space-y-1.5">
          <span className="text-[11px] font-medium text-indigo-600">
            {t.categories[product.categorySlug]}
          </span>
          <h3
            className="text-sm font-semibold text-slate-900 line-clamp-2 group-hover:text-indigo-700 transition-colors leading-snug"
            data-testid="product-title"
          >
            {title}
          </h3>
          <p className="text-[11px] text-slate-400 line-clamp-1">
            {product.originalTitleZh}
          </p>
        </div>

        <div className="pt-2.5 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <div
              className="text-base font-bold text-slate-900"
              data-testid="product-uzs-price"
            >
              {formatUzs(product.finalPriceUzs, locale)}
            </div>
            <div className="text-[11px] text-slate-500">
              {t.catalog.originalCnyPrefix} {formatCny(product.originalPriceCny)}
            </div>
          </div>
          {product.variants.length > 1 && (
            <span className="text-[11px] font-medium text-slate-500 bg-slate-100 rounded-md px-2 py-0.5 shrink-0">
              {product.variants.length} var.
            </span>
          )}
        </div>
      </div>
    </LocalizedClientLink>
  )
}
