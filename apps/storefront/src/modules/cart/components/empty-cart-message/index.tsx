"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading, Text } from "@modules/common/components/ui"

const EmptyCartMessage = () => {
  const { t } = useMarketplaceLocale()

  return (
    <div
      className="py-20 px-4 flex flex-col justify-center items-center text-center"
      data-testid="empty-cart-message"
    >
      <Heading level="h1" className="text-2xl sm:text-3xl font-bold text-slate-900">
        {t.cart.emptyTitle}
      </Heading>
      <Text className="text-sm sm:text-base text-slate-600 mt-3 mb-6 max-w-md">
        {t.cart.emptyDescription}
      </Text>
      <LocalizedClientLink href="/store">
        <Button size="large">{t.cart.exploreProducts}</Button>
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
