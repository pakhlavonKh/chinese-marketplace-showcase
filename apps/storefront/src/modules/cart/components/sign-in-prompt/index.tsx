"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading, Text } from "@modules/common/components/ui"

const SignInPrompt = () => {
  const { t } = useMarketplaceLocale()

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <Heading level="h2" className="text-base font-bold text-slate-900">
          {t.cart.signInPromptTitle}
        </Heading>
        <Text className="text-xs sm:text-sm text-slate-600 mt-1">
          {t.cart.signInPromptSubtitle}
        </Text>
      </div>
      <LocalizedClientLink href="/account">
        <Button variant="secondary" size="small" data-testid="sign-in-button">
          {t.cart.signInButton}
        </Button>
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
