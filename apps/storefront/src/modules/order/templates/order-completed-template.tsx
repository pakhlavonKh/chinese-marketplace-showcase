import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading } from "@modules/common/components/ui"
import Items from "@modules/order/components/items"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)

  return (
    <div className="py-10 min-h-[calc(100vh-140px)]">
      <div className="content-container flex flex-col justify-center items-center gap-y-6 max-w-4xl w-full">
        <div
          className="flex flex-col gap-6 w-full rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs"
          data-testid="order-complete-container"
        >
          <div className="space-y-2 border-b border-slate-100 pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircleSolid className="h-4 w-4 text-emerald-600" />
              {t.orderConfirmed.badge}
            </span>
            <Heading level="h1" className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.orderConfirmed.thankYou} {t.orderConfirmed.subtitle}
            </Heading>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 pt-2">
              <span>
                {t.orderConfirmed.orderNumber}:{" "}
                <strong className="text-indigo-700" data-testid="order-id">
                  #{order.display_id}
                </strong>
              </span>
              <span>
                {t.orderConfirmed.orderDate}:{" "}
                <strong className="text-slate-900" data-testid="order-date">
                  {new Date(order.created_at).toLocaleDateString(
                    locale === "ru" ? "ru-RU" : "uz-UZ"
                  )}
                </strong>
              </span>
              {order.email && (
                <span>
                  {t.orderConfirmed.emailLabel}:{" "}
                  <strong className="text-slate-900" data-testid="order-email">
                    {order.email}
                  </strong>
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-1">
            <h2 className="text-sm font-bold text-indigo-950">
              {t.orderConfirmed.crossBorderNoticeTitle}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-900 leading-relaxed">
              {t.orderConfirmed.crossBorderNoticeBody}
            </p>
          </div>

          <div className="space-y-4">
            <Heading level="h2" className="text-lg font-bold text-slate-900">
              {t.orderConfirmed.summaryTitle}
            </Heading>
            <Items order={order} />
            <CartTotals totals={order} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-sm">
            <div className="space-y-1" data-testid="shipping-address-summary">
              <h3 className="font-bold text-slate-900">
                {t.orderConfirmed.shippingDetailsTitle}
              </h3>
              <p className="text-slate-600">
                {order.shipping_address?.first_name}{" "}
                {order.shipping_address?.last_name}
              </p>
              <p className="text-slate-600">
                {order.shipping_address?.address_1}
              </p>
              <p className="text-slate-600">
                {order.shipping_address?.postal_code}{" "}
                {order.shipping_address?.city},{" "}
                {order.shipping_address?.country_code?.toUpperCase()}
              </p>
              {order.shipping_methods?.[0] && (
                <p className="text-indigo-700 font-medium pt-1">
                  {(order.shipping_methods[0] as { name?: string })?.name} (
                  {convertToLocale({
                    amount: order.shipping_methods[0]?.total ?? 0,
                    currency_code: order.currency_code,
                    locale,
                  })}
                  )
                </p>
              )}
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-slate-900">
                {t.orderConfirmed.paymentDetailsTitle}
              </h3>
              <p className="text-slate-600">
                {t.orderConfirmed.simulatedPaymentLabel}
              </p>
              <p className="text-slate-900 font-semibold">
                {convertToLocale({
                  amount: order.total,
                  currency_code: order.currency_code,
                  locale,
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
            <LocalizedClientLink href="/account/orders">
              <Button variant="secondary">{t.orderConfirmed.viewMyOrders}</Button>
            </LocalizedClientLink>
            <LocalizedClientLink href="/store">
              <Button>{t.orderConfirmed.continueShopping}</Button>
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </div>
  )
}
