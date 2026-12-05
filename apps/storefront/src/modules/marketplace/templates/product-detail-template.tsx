"use client"

import { addToCart } from "@lib/data/cart"
import {
  getLocalizedProductDescription,
  getLocalizedProductTitle,
  MarketplaceProduct,
  MarketplaceVariant,
} from "@lib/data/marketplace"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { formatCny, formatUzs } from "@lib/util/money"
import { ArrowUpRightMini, CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, clx } from "@modules/common/components/ui"
import MarketplaceProductCard from "@modules/marketplace/components/marketplace-product-card"
import PricingBreakdownCard from "@modules/marketplace/components/pricing-breakdown-card"
import Image from "next/image"
import { useState } from "react"

export default function ProductDetailTemplate({
  product,
  medusaProduct,
  relatedProducts,
  countryCode,
}: {
  product: MarketplaceProduct
  medusaProduct: HttpTypes.StoreProduct | null
  relatedProducts: MarketplaceProduct[]
  countryCode: string
}) {
  const { locale, t } = useMarketplaceLocale()

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0)
  const [selectedImageIdx, setSelectedImageIdx] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [showChineseOriginal, setShowChineseOriginal] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [cartError, setCartError] = useState<string | null>(null)

  const variants = product.variants ?? []
  const activeVariant: MarketplaceVariant | undefined =
    variants[selectedVariantIdx] ?? variants[0]

  const galleryImages = Array.from(
    new Set([
      ...(activeVariant?.image ? [activeVariant.image] : []),
      ...product.images,
    ])
  )
  const activeImage = galleryImages[selectedImageIdx] ?? galleryImages[0]

  const localizedTitle = getLocalizedProductTitle(product, locale)
  const localizedDescription = getLocalizedProductDescription(product, locale)

  // Resolve real Medusa variant ID (prefer MarketplaceProduct mapping, fallback to StoreProduct match)
  const resolvedMedusaVariantId =
    activeVariant?.medusaVariantId ||
    medusaProduct?.variants?.find((v) => v.sku === activeVariant?.sku)?.id ||
    medusaProduct?.variants?.[selectedVariantIdx]?.id ||
    medusaProduct?.variants?.[0]?.id ||
    null

  const activeStock = activeVariant?.stockStatus ?? product.stockStatus
  const isOutOfStock = activeStock === "out_of_stock"

  const activeUnitPriceUzs =
    activeVariant?.finalPriceUzs ?? product.finalPriceUzs
  const activeUnitPriceCny =
    activeVariant?.priceCny ?? product.originalPriceCny

  // Adjust breakdown proportionally when user chooses a differently-priced variant
  const activeBreakdown =
    activeVariant && activeVariant.priceCny !== product.originalPriceCny
      ? {
          ...product.pricingBreakdown,
          originalPriceCny: activeVariant.priceCny,
          convertedPriceUzs: Math.round(
            activeVariant.priceCny * product.pricingBreakdown.exchangeRate
          ),
          finalPriceUzs: activeVariant.finalPriceUzs,
        }
      : product.pricingBreakdown

  const stockBadge = () => {
    switch (activeStock) {
      case "in_stock":
        return {
          label: t.product.inStock,
          cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
        }
      case "low_stock":
        return {
          label: t.product.lowStock,
          cls: "bg-amber-50 text-amber-700 border-amber-200",
        }
      case "out_of_stock":
        return {
          label: t.product.outOfStock,
          cls: "bg-red-50 text-red-700 border-red-200",
        }
      default:
        return {
          label: t.product.stockUnknown,
          cls: "bg-slate-100 text-slate-600 border-slate-200",
        }
    }
  }

  const badge = stockBadge()

  const handleAddToCart = async () => {
    if (!resolvedMedusaVariantId) {
      setCartError(t.product.cartSyncWarning)
      return
    }
    setCartError(null)
    setIsAdding(true)
    try {
      await addToCart({
        variantId: resolvedMedusaVariantId,
        quantity,
        countryCode,
      })
      notifyCartUpdated()
      setAddedFeedback(true)
      setTimeout(() => setAddedFeedback(false), 3000)
    } catch (err) {
      setCartError(err instanceof Error ? err.message : t.product.cartSyncWarning)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="content-container py-8 md:py-12" data-testid="product-container">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
        <LocalizedClientLink
          href="/store"
          className="hover:text-indigo-600 font-medium"
        >
          {t.product.backToCatalog}
        </LocalizedClientLink>
        <span>/</span>
        <LocalizedClientLink
          href={`/store?category=${product.categorySlug}`}
          className="hover:text-indigo-600"
        >
          {t.categories[product.categorySlug]}
        </LocalizedClientLink>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate max-w-xs sm:max-w-md">
          {localizedTitle}
        </span>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-slate-200 bg-[#F5F6FA]">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={localizedTitle}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                No image
              </div>
            )}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="rounded-full bg-white/95 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-800 shadow-xs">
                {t.sources[product.source].name}
              </span>
              {product.isDemo && (
                <span className="rounded-full bg-indigo-600/95 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                  {t.catalog.demoDataBadge}
                </span>
              )}
            </div>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={clx(
                    "relative h-20 w-20 rounded-xl overflow-hidden border-2 bg-[#F5F6FA] shrink-0 transition-all",
                    idx === selectedImageIdx
                      ? "border-indigo-600 ring-2 ring-indigo-100"
                      : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <Image
                    src={imgUrl}
                    alt={`${localizedTitle} ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Demo Origin Notice */}
          {product.isDemo && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs text-indigo-900">
              {t.product.demoOriginNotice}
            </div>
          )}
        </div>

        {/* Right: Info, Variants, Quantity, Add to Cart & Pricing */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={clx(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  badge.cls
                )}
                data-testid="product-availability"
              >
                {badge.label}
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {t.product.translationStatusLabel}:{" "}
                {t.product.translationStatuses[product.translationStatus]}
              </span>
            </div>

            <h1
              className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight"
              data-testid="product-title"
            >
              {localizedTitle}
            </h1>

            <p
              className="text-sm sm:text-base text-slate-600 leading-relaxed"
              data-testid="product-description"
            >
              {localizedDescription}
            </p>
          </div>

          {/* Primary Price Header */}
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 to-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-medium text-indigo-700 block">
                {t.product.estimatedFinalPrice}
              </span>
              <div
                className="text-2xl sm:text-3xl font-extrabold text-slate-900"
                data-testid="product-price"
              >
                {formatUzs(activeUnitPriceUzs * quantity, locale)}
              </div>
              <span className="text-xs text-slate-500">
                {t.product.originalCnyPrice}:{" "}
                <strong className="text-slate-700">
                  {formatCny(activeUnitPriceCny * quantity)}
                </strong>
              </span>
            </div>

            <a
              href={product.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
              data-testid="original-marketplace-link"
            >
              <span>{t.product.openOriginalListing}</span>
              <ArrowUpRightMini />
            </a>
          </div>

          {/* Original Chinese Title & Description Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t.product.originalChineseTitle}
              </span>
              <button
                type="button"
                onClick={() => setShowChineseOriginal((v) => !v)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                {showChineseOriginal
                  ? t.product.hideOriginalChinese
                  : t.product.showOriginalChinese}
              </button>
            </div>
            <p
              className="text-sm font-medium text-slate-800"
              data-testid="original-chinese-title"
            >
              {product.originalTitleZh}
            </p>
            {showChineseOriginal && product.originalDescriptionZh && (
              <p className="text-xs text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
                {product.originalDescriptionZh}
              </p>
            )}
          </div>

          {/* Variants Selector */}
          {variants.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-sm font-semibold text-slate-900 block">
                {t.product.variantsTitle}
              </span>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant, idx) => {
                  const label =
                    locale === "ru"
                      ? variant.labelRu || variant.labelZh
                      : variant.labelUz || variant.labelZh
                  const selected = idx === selectedVariantIdx
                  return (
                    <button
                      key={variant.externalVariantId}
                      type="button"
                      onClick={() => {
                        setSelectedVariantIdx(idx)
                        setSelectedImageIdx(0)
                      }}
                      data-testid={`variant-option-${idx}`}
                      className={clx(
                        "rounded-xl border px-3.5 py-2 text-left transition-all",
                        selected
                          ? "border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-100"
                          : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                      )}
                    >
                      <span className="block text-xs font-semibold">
                        {label}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {formatUzs(variant.finalPriceUzs, locale)} ·{" "}
                        {formatCny(variant.priceCny)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector + Add to Cart */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between rounded-xl border border-slate-200 bg-white px-2 h-12 sm:w-36">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100 font-bold"
                data-testid="qty-decrease"
              >
                -
              </button>
              <span
                className="text-sm font-bold text-slate-900 px-2"
                data-testid="qty-value"
              >
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100 font-bold"
                data-testid="qty-increase"
              >
                +
              </button>
            </div>

            <Button
              type="button"
              size="large"
              className="flex-1 h-12 text-sm sm:text-base font-semibold"
              disabled={isOutOfStock || isAdding}
              isLoading={isAdding}
              onClick={handleAddToCart}
              data-testid="add-product-button"
            >
              {isOutOfStock
                ? t.product.outOfStock
                : addedFeedback
                ? t.product.addedToCart
                : t.product.addToCart}
            </Button>
          </div>

          {addedFeedback && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800">
              <CheckCircleSolid className="text-emerald-600 shrink-0" />
              <span>{t.product.addedToCart}</span>
              <LocalizedClientLink
                href="/cart"
                className="ml-auto font-semibold underline hover:text-emerald-950"
              >
                {t.cart.goToCart}
              </LocalizedClientLink>
            </div>
          )}

          {cartError && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
              {cartError}
            </div>
          )}

          {/* Pricing Breakdown */}
          <PricingBreakdownCard
            breakdown={activeBreakdown}
            quantity={quantity}
          />
        </div>
      </div>

      {/* Specifications & Delivery Tabs */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t.product.specificationsTitle}
          </h2>
          {product.specifications.length > 0 ? (
            <dl className="divide-y divide-slate-100 text-sm">
              {product.specifications.map((spec) => (
                <div
                  key={spec.keyZh}
                  className="py-2.5 flex items-center justify-between gap-4"
                >
                  <dt className="text-slate-500">
                    {locale === "ru"
                      ? spec.keyRu || spec.keyZh
                      : spec.keyUz || spec.keyZh}
                  </dt>
                  <dd className="font-medium text-slate-900 text-right">
                    {locale === "ru"
                      ? spec.valueRu || spec.valueZh
                      : spec.valueUz || spec.valueZh}
                  </dd>
                </div>
              ))}
              {product.weightKg && (
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-500">
                    {t.product.weightEstimateLabel}
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {product.weightKg} kg
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-sm text-slate-500">
              {t.product.noSpecifications}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.product.shippingReturnsTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.product.shippingReturnsBody}
          </p>
          <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
            {t.product.pricingDisclaimer}
          </p>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {t.product.relatedProductsTitle}
            </h2>
            <LocalizedClientLink
              href={`/store?category=${product.categorySlug}`}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              {t.home.viewAllProducts}
            </LocalizedClientLink>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {relatedProducts.map((rel) => (
              <MarketplaceProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
