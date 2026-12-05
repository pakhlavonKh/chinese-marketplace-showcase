"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
  }
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const { locale, t } = useMarketplaceLocale()
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
  } = totals

  return (
    <div>
      <div className="flex flex-col gap-y-2.5 text-sm text-slate-600">
        <div className="flex items-center justify-between">
          <span>{t.cart.subtotal}</span>
          <span
            className="font-medium text-slate-900"
            data-testid="cart-subtotal"
            data-value={item_subtotal || 0}
          >
            {convertToLocale({
              amount: item_subtotal ?? 0,
              currency_code,
              locale,
            })}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>{t.cart.shipping}</span>
          <span
            className="font-medium text-slate-900"
            data-testid="cart-shipping"
            data-value={shipping_subtotal || 0}
          >
            {convertToLocale({
              amount: shipping_subtotal ?? 0,
              currency_code,
              locale,
            })}
          </span>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-center justify-between">
            <span>{t.cart.discount}</span>
            <span
              className="text-indigo-600 font-medium"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              -{" "}
              {convertToLocale({
                amount: discount_subtotal ?? 0,
                currency_code,
                locale,
              })}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span>{t.cart.taxes}</span>
          <span
            className="font-medium text-slate-900"
            data-testid="cart-taxes"
            data-value={tax_total || 0}
          >
            {convertToLocale({
              amount: tax_total ?? 0,
              currency_code,
              locale,
            })}
          </span>
        </div>
      </div>
      <div className="h-px w-full border-b border-slate-200 my-4" />
      <div className="flex items-center justify-between text-slate-900 mb-2">
        <span className="text-base font-bold">{t.cart.total}</span>
        <span
          className="text-xl font-extrabold text-indigo-700"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code, locale })}
        </span>
      </div>
      <div className="h-px w-full border-b border-slate-200 mt-4" />
    </div>
  )
}

export default CartTotals
