import { ruDictionary } from "./ru"
import { Dictionary, MarketplaceLocale } from "./types"
import { uzDictionary } from "./uz"

export type { Dictionary, MarketplaceLocale, MarketplaceSource, MarketplaceCategoryKey } from "./types"

export const DEFAULT_MARKETPLACE_LOCALE: MarketplaceLocale = "uz"
export const MARKETPLACE_LOCALE_COOKIE = "_marketplace_locale"

export const dictionaries: Record<MarketplaceLocale, Dictionary> = {
  uz: uzDictionary,
  ru: ruDictionary,
}

export function normalizeMarketplaceLocale(
  value?: string | null
): MarketplaceLocale {
  if (!value) {
    return DEFAULT_MARKETPLACE_LOCALE
  }
  const lower = value.toLowerCase()
  if (lower.startsWith("ru")) {
    return "ru"
  }
  return "uz"
}

export function getDictionary(locale?: string | null): Dictionary {
  return dictionaries[normalizeMarketplaceLocale(locale)]
}
