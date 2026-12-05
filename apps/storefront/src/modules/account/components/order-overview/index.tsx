"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import OrderCard from "../order-card"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  const { t } = useMarketplaceLocale()

  if (orders?.length) {
    return (
      <div className="flex flex-col gap-y-6 w-full">
        {orders.map((o) => (
          <div
            key={o.id}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <OrderCard order={o} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="w-full rounded-2xl border border-slate-200 bg-white p-10 flex flex-col items-center text-center gap-y-3"
      data-testid="no-orders-container"
    >
      <h2 className="text-lg font-bold text-slate-900">
        {t.orders.noOrdersTitle}
      </h2>
      <p className="text-sm text-slate-600 max-w-md">
        {t.orders.noOrdersSubtitle}
      </p>
      <div className="mt-2">
        <LocalizedClientLink href="/store" passHref>
          <Button data-testid="continue-shopping-button">
            {t.cart.exploreProducts}
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderOverview
