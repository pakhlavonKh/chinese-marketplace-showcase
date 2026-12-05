import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import MarketplaceHeaderContent from "@modules/layout/components/marketplace-header"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().catch((): StoreRegion[] => []),
    listLocales().catch(() => null),
    getLocale(),
  ])

  return (
    <MarketplaceHeaderContent
      sideMenu={
        <SideMenu
          regions={regions}
          locales={locales}
          currentLocale={currentLocale}
        />
      }
      cartSlot={
        <Suspense
          fallback={
            <LocalizedClientLink
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-indigo-700"
              href="/cart"
              data-testid="nav-cart-link"
            >
              0
            </LocalizedClientLink>
          }
        >
          <CartButton />
        </Suspense>
      }
    />
  )
}
