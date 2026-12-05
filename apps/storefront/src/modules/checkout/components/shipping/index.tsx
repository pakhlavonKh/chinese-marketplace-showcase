"use client"
import { Radio, RadioGroup } from "@headlessui/react"
import { setShippingMethod } from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { convertToLocale } from "@lib/util/money"
import { CheckCircleSolid, Loader } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import Divider from "@modules/common/components/divider"
import MedusaRadio from "@modules/common/components/radio"
import { Button, clx, Heading, Text } from "@modules/common/components/ui"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

type ShippingProps = {
  cart: HttpTypes.StoreCart
  availableShippingMethods: HttpTypes.StoreCartShippingOption[] | null
}

const Shipping: React.FC<ShippingProps> = ({
  cart,
  availableShippingMethods,
}) => {
  const { locale, t } = useMarketplaceLocale()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingPrices, setIsLoadingPrices] = useState(false)

  const [calculatedPricesMap, setCalculatedPricesMap] = useState<
    Record<string, number>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [shippingMethodId, setShippingMethodId] = useState<string | null>(
    cart.shipping_methods?.at(-1)?.shipping_option_id || null
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "delivery"

  const shippingMethods = availableShippingMethods?.filter(
    (sm) =>
      (
        sm as unknown as {
          service_zone?: { fulfillment_set?: { type?: string } }
        }
      ).service_zone?.fulfillment_set?.type !== "pickup"
  )

  useEffect(() => {
    const calcOptions =
      shippingMethods?.filter((sm) => sm.price_type === "calculated") ?? []
    if (!calcOptions.length) {
      return
    }

    let cancelled = false
    Promise.resolve()
      .then(() => {
        if (!cancelled) setIsLoadingPrices(true)
        return Promise.allSettled(
          calcOptions.map((sm) => calculatePriceForShippingOption(sm.id, cart.id))
        )
      })
      .then((res) => {
        if (cancelled) return
        const pricesMap: Record<string, number> = {}
        res
          .filter((r) => r.status === "fulfilled")
          .forEach((p) => {
            if (p.value?.id) {
              pricesMap[p.value.id] = p.value.amount ?? 0
            }
          })
        setCalculatedPricesMap(pricesMap)
        setIsLoadingPrices(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableShippingMethods, cart.id])

  const handleEdit = () => {
    router.push(pathname + "?step=delivery", { scroll: false })
  }

  const handleSubmit = () => {
    router.push(pathname + "?step=payment", { scroll: false })
  }

  const handleSetShippingMethod = async (id: string) => {
    setError(null)
    let currentId: string | null = null
    setIsLoading(true)
    setShippingMethodId((prev) => {
      currentId = prev
      return id
    })

    await setShippingMethod({ cartId: cart.id, shippingMethodId: id })
      .catch((err) => {
        setShippingMethodId(currentId)
        setError(err.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-xl sm:text-2xl font-bold text-slate-900 gap-x-2 items-center",
            {
              "opacity-50 pointer-events-none select-none":
                !isOpen && cart.shipping_methods?.length === 0,
            }
          )}
        >
          {t.checkout.deliveryTitle}
          {!isOpen && (cart.shipping_methods?.length ?? 0) > 0 && (
            <CheckCircleSolid className="text-indigo-600" />
          )}
        </Heading>
        {!isOpen &&
          cart?.shipping_address &&
          cart?.billing_address &&
          cart?.email && (
            <Text>
              <button
                onClick={handleEdit}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                data-testid="edit-delivery-button"
              >
                {t.checkout.edit}
              </button>
            </Text>
          )}
      </div>

      {isOpen ? (
        <>
          <div className="space-y-3" data-testid="delivery-options-container">
            <div>
              <span className="font-semibold text-sm text-slate-900 block">
                {t.checkout.shippingMethodLabel}
              </span>
              <span className="text-xs text-slate-500">
                {t.checkout.shippingMethodHint}
              </span>
            </div>

            <RadioGroup
              value={shippingMethodId}
              onChange={(v) => {
                if (v) {
                  void handleSetShippingMethod(v)
                }
              }}
            >
              {shippingMethods?.map((option) => {
                const isDisabled =
                  option.price_type === "calculated" &&
                  !isLoadingPrices &&
                  typeof calculatedPricesMap[option.id] !== "number"

                return (
                  <Radio
                    key={option.id}
                    value={option.id}
                    data-testid="delivery-option-radio"
                    disabled={isDisabled}
                    className={clx(
                      "flex items-center justify-between text-sm cursor-pointer py-4 border rounded-xl px-5 mb-2.5 transition-all",
                      {
                        "border-indigo-600 bg-indigo-50/50":
                          option.id === shippingMethodId,
                        "border-slate-200 hover:border-indigo-300":
                          option.id !== shippingMethodId && !isDisabled,
                        "opacity-50 cursor-not-allowed": isDisabled,
                      }
                    )}
                  >
                    <div className="flex items-center gap-x-3">
                      <MedusaRadio checked={option.id === shippingMethodId} />
                      <span className="font-medium text-slate-900">
                        {option.name}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {option.price_type === "flat" ? (
                        convertToLocale({
                          amount: option.amount!,
                          currency_code: cart?.currency_code,
                          locale,
                        })
                      ) : calculatedPricesMap[option.id] !== undefined ? (
                        convertToLocale({
                          amount: calculatedPricesMap[option.id],
                          currency_code: cart?.currency_code,
                          locale,
                        })
                      ) : isLoadingPrices ? (
                        <Loader />
                      ) : (
                        "-"
                      )}
                    </span>
                  </Radio>
                )
              })}
            </RadioGroup>
          </div>

          <ErrorMessage
            error={error}
            data-testid="delivery-option-error-message"
          />
          <Button
            size="large"
            className="mt-4"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={!cart.shipping_methods?.[0]}
            data-testid="submit-delivery-option-button"
          >
            {t.checkout.continueToPayment}
          </Button>
        </>
      ) : (
        <div>
          {cart && (cart.shipping_methods?.length ?? 0) > 0 && (
            <div className="text-sm">
              <Text className="font-semibold text-slate-900 mb-1">
                {t.checkout.shippingMethodLabel}
              </Text>
              <Text className="text-slate-600">
                {cart.shipping_methods!.at(-1)!.name}{" "}
                {convertToLocale({
                  amount: cart.shipping_methods!.at(-1)!.amount!,
                  currency_code: cart?.currency_code,
                  locale,
                })}
              </Text>
            </div>
          )}
        </div>
      )}
      <Divider className="mt-6" />
    </div>
  )
}

export default Shipping
