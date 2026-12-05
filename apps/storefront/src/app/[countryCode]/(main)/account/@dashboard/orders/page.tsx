import { Metadata } from "next"

import { listOrders } from "@lib/data/orders"
import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import TransferRequestForm from "@modules/account/components/transfer-request-form"
import OrderOverview from "@modules/account/components/order-overview"
import Divider from "@modules/common/components/divider"
import { HttpTypes } from "@medusajs/types"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)
  return {
    title: t.orders.myOrdersTitle,
    description: t.orders.myOrdersSubtitle,
  }
}

export default async function Orders() {
  const [orders, locale] = await Promise.all([
    listOrders().catch((): HttpTypes.StoreOrder[] => []),
    getMarketplaceLocale(),
  ])
  const t = getDictionary(locale)

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-2">
        <h1 className="text-2xl font-bold text-slate-900">
          {t.orders.myOrdersTitle}
        </h1>
        <p className="text-sm text-slate-600">{t.orders.myOrdersSubtitle}</p>
      </div>
      <div>
        <OrderOverview orders={orders ?? []} />
        <Divider className="mb-8 mt-8" />
        <TransferRequestForm />
      </div>
    </div>
  )
}
