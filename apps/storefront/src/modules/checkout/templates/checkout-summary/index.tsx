"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { HttpTypes } from "@medusajs/types"
import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import { Heading } from "@modules/common/components/ui"

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const { t } = useMarketplaceLocale()

  return (
    <div className="sticky top-24 flex flex-col gap-y-6">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-y-4">
        <Heading level="h2" className="text-xl font-bold text-slate-900">
          {t.checkout.summaryTitle}
        </Heading>
        <Divider />
        <CartTotals totals={cart} />
        <ItemsPreviewTemplate cart={cart} />
        <DiscountCode cart={cart} />
      </div>
    </div>
  )
}

export default CheckoutSummary
