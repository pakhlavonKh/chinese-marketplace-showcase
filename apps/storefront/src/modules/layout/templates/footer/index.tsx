"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { MarketplaceCategoryKey, MarketplaceSource } from "@lib/i18n/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const CATEGORY_KEYS: MarketplaceCategoryKey[] = [
  "electronics",
  "clothing",
  "shoes",
  "home-kitchen",
  "accessories",
]

const SOURCE_KEYS: MarketplaceSource[] = [
  "taobao",
  "1688",
  "tmall",
  "pinduoduo",
  "alibaba",
]

export default function Footer() {
  const { t } = useMarketplaceLocale()

  return (
    <footer className="border-t border-slate-200 bg-white w-full mt-16">
      <div className="content-container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-3">
            <LocalizedClientLink
              href="/"
              className="inline-flex items-center gap-2.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs">
                SB
              </span>
              <span className="text-lg font-bold text-slate-900">
                {t.brand.name}
              </span>
            </LocalizedClientLink>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              {t.footer.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 border border-indigo-100">
              {t.footer.demoFootnote}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footer.platformsHeading}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              {SOURCE_KEYS.map((source) => (
                <li key={source}>
                  <LocalizedClientLink
                    href={`/store?source=${source}`}
                    className="hover:text-indigo-600 transition-colors"
                  >
                    {t.sources[source].name}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footer.categoriesHeading}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              {CATEGORY_KEYS.map((cat) => (
                <li key={cat}>
                  <LocalizedClientLink
                    href={`/store?category=${cat}`}
                    className="hover:text-indigo-600 transition-colors"
                  >
                    {t.categories[cat]}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footer.serviceHeading}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <LocalizedClientLink
                  href="/how-it-works"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {t.footer.howItWorksLink}
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/shipping"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {t.footer.shippingLink}
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/returns"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {t.footer.returnsLink}
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/terms"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {t.footer.termsLink}
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/privacy"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {t.footer.privacyLink}
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/contact"
                  className="hover:text-indigo-600 transition-colors"
                >
                  {t.footer.contactLink}
                </LocalizedClientLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} {t.footer.copyright}
          </span>
          <span>UZS · O&apos;zbekcha / Русский · CN → UZ</span>
        </div>
      </div>
    </footer>
  )
}
