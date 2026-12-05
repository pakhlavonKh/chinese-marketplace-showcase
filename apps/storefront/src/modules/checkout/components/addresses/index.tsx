"use client"
import { setAddresses } from "@lib/data/cart"
import { useMarketplaceLocale } from "@lib/i18n/context"
import useToggleState from "@lib/hooks/use-toggle-state"
import compareAddresses from "@lib/util/compare-addresses"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import Divider from "@modules/common/components/divider"
import { Heading, Text } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const { t } = useMarketplaceLocale()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address" || !searchParams.get("step")

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className="flex flex-row text-xl sm:text-2xl font-bold text-slate-900 gap-x-2 items-center"
        >
          {t.checkout.shippingAddressTitle}
          {!isOpen && cart?.shipping_address && (
            <CheckCircleSolid className="text-indigo-600" />
          )}
        </Heading>
        {!isOpen && cart?.shipping_address && (
          <Text>
            <button
              onClick={handleEdit}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              data-testid="edit-address-button"
            >
              {t.checkout.edit}
            </button>
          </Text>
        )}
      </div>
      {isOpen ? (
        <form action={formAction}>
          <div className="pb-2">
            <ShippingAddress
              customer={customer}
              checked={sameAsBilling}
              onChange={toggleSameAsBilling}
              cart={cart}
            />

            {!sameAsBilling && (
              <div>
                <Heading
                  level="h2"
                  className="text-xl font-bold text-slate-900 gap-x-4 pb-6 pt-8"
                >
                  {t.checkout.billingAddressTitle}
                </Heading>

                <BillingAddress cart={cart} />
              </div>
            )}
            <SubmitButton className="mt-6" data-testid="submit-address-button">
              {t.checkout.continueToDelivery}
            </SubmitButton>
            <ErrorMessage error={message} data-testid="address-error-message" />
          </div>
        </form>
      ) : (
        <div>
          <div className="text-sm">
            {cart && cart.shipping_address ? (
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div
                  className="flex flex-col flex-1"
                  data-testid="shipping-address-summary"
                >
                  <Text className="font-semibold text-slate-900 mb-1">
                    {t.checkout.shippingAddressTitle}
                  </Text>
                  <Text className="text-slate-600">
                    {cart.shipping_address.first_name}{" "}
                    {cart.shipping_address.last_name}
                  </Text>
                  <Text className="text-slate-600">
                    {cart.shipping_address.address_1}{" "}
                    {cart.shipping_address.address_2}
                  </Text>
                  <Text className="text-slate-600">
                    {cart.shipping_address.postal_code},{" "}
                    {cart.shipping_address.city}
                  </Text>
                  <Text className="text-slate-600">
                    {cart.shipping_address.country_code?.toUpperCase()}
                  </Text>
                </div>

                <div
                  className="flex flex-col flex-1"
                  data-testid="shipping-contact-summary"
                >
                  <Text className="font-semibold text-slate-900 mb-1">
                    {t.checkout.email} / {t.checkout.phone}
                  </Text>
                  <Text className="text-slate-600">
                    {cart.shipping_address.phone}
                  </Text>
                  <Text className="text-slate-600">{cart.email}</Text>
                </div>
              </div>
            ) : (
              <div>
                <Spinner />
              </div>
            )}
          </div>
        </div>
      )}
      <Divider className="mt-6" />
    </div>
  )
}

export default Addresses
