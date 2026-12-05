"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import { useMemo } from "react"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const { locale, t } = useMarketplaceLocale()

  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const numberOfProducts = useMemo(() => {
    return order.items?.length ?? 0
  }, [order])

  return (
    <div className="bg-white flex flex-col" data-testid="order-card">
      <div className="uppercase text-base font-bold text-slate-900 mb-1">
        #<span data-testid="order-display-id">{order.display_id}</span>
      </div>
      <div className="flex flex-wrap items-center divide-x divide-slate-200 text-xs sm:text-sm text-slate-600">
        <span className="pr-3" data-testid="order-created-at">
          {new Date(order.created_at).toLocaleDateString(
            locale === "ru" ? "ru-RU" : "uz-UZ"
          )}
        </span>
        <span
          className="px-3 font-semibold text-indigo-700"
          data-testid="order-amount"
        >
          {convertToLocale({
            amount: order.total,
            currency_code: order.currency_code,
            locale,
          })}
        </span>
        <span className="pl-3">{`${numberOfLines} ${
          numberOfLines > 1 ? t.orders.itemsLabel : t.orders.itemLabel
        }`}</span>
      </div>
      <div className="grid grid-cols-2 small:grid-cols-4 gap-4 my-4">
        {order.items?.slice(0, 3).map((i) => (
          <div
            key={i.id}
            className="flex flex-col gap-y-2"
            data-testid="order-item"
          >
            <Thumbnail thumbnail={i.thumbnail} images={[]} size="square" />
            <div className="flex items-center text-xs text-slate-700">
              <span className="font-semibold truncate" data-testid="item-title">
                {i.title}
              </span>
              <span className="ml-1.5">×</span>
              <span data-testid="item-quantity">{i.quantity}</span>
            </div>
          </div>
        ))}
        {numberOfProducts > 4 && (
          <div className="w-full h-full flex flex-col items-center justify-center text-xs text-slate-500">
            <span>+ {numberOfLines - 4}</span>
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <LocalizedClientLink href={`/account/orders/details/${order.id}`}>
          <Button
            data-testid="order-details-link"
            variant="secondary"
            size="small"
          >
            {t.orders.seeDetails}
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard
