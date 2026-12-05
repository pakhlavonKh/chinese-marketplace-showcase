import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import MarketplaceLanguageSelector from "@modules/layout/components/marketplace-language-selector"

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)

  return (
    <div className="w-full bg-[#F8FAFC] relative min-h-screen flex flex-col">
      <div className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 flex items-center gap-x-2 flex-1 basis-0 transition-colors"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span>{t.checkout.backToCart}</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="flex items-center gap-2 font-bold text-slate-900"
            data-testid="store-link"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white text-xs font-bold">
              SB
            </span>
            <span>{t.brand.name}</span>
          </LocalizedClientLink>
          <div className="flex-1 basis-0 flex justify-end items-center gap-2">
            <span className="hidden sm:inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
              UZS
            </span>
            <MarketplaceLanguageSelector compact />
          </div>
        </nav>
      </div>
      <div className="relative flex-1" data-testid="checkout-container">
        {children}
      </div>
      <footer className="py-6 border-t border-slate-200 bg-white w-full flex items-center justify-center text-xs text-slate-500">
        <span>{t.checkout.demoCheckoutNotice}</span>
      </footer>
    </div>
  )
}
