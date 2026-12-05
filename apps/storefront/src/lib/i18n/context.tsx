"use client"

import React, { createContext, useContext, useMemo } from "react"
import {
  DEFAULT_MARKETPLACE_LOCALE,
  Dictionary,
  getDictionary,
  MarketplaceLocale,
  normalizeMarketplaceLocale,
} from "./index"

type LocaleContextValue = {
  locale: MarketplaceLocale
  t: Dictionary
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_MARKETPLACE_LOCALE,
  t: getDictionary(DEFAULT_MARKETPLACE_LOCALE),
})

export function MarketplaceLocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale?: string | null
  children: React.ReactNode
}) {
  const value = useMemo<LocaleContextValue>(() => {
    const locale = normalizeMarketplaceLocale(initialLocale)
    return {
      locale,
      t: getDictionary(locale),
    }
  }, [initialLocale])

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  )
}

export function useMarketplaceLocale() {
  return useContext(LocaleContext)
}
