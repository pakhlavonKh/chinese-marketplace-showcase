import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getDictionary } from "@lib/i18n"
import { getMarketplaceLocale } from "@lib/i18n/server"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getMarketplaceLocale()
  const t = getDictionary(locale)
  return {
    title: t.checkout.title,
  }
}

export default async function Checkout() {
  const cart = await retrieveCart()

  if (!cart) {
    return notFound()
  }

  const [customer, locale] = await Promise.all([
    retrieveCustomer().catch(() => null),
    getMarketplaceLocale(),
  ])
  const t = getDictionary(locale)

  return (
    <div className="content-container py-8 md:py-12 space-y-6">
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3.5 text-xs sm:text-sm text-indigo-900">
        {t.checkout.demoCheckoutNotice}
      </div>

      <div className="grid grid-cols-1 small:grid-cols-[1fr_400px] gap-8 items-start">
        <PaymentWrapper cart={cart}>
          <CheckoutForm cart={cart} customer={customer} />
        </PaymentWrapper>
        <CheckoutSummary cart={cart} />
      </div>
    </div>
  )
}
