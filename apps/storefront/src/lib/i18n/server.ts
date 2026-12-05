"use server"

import { cookies as nextCookies } from "next/headers"
import {
  MARKETPLACE_LOCALE_COOKIE,
  MarketplaceLocale,
  normalizeMarketplaceLocale,
} from "./index"
import { setLocaleCookie } from "@lib/data/locale-actions"

export async function getMarketplaceLocale(): Promise<MarketplaceLocale> {
  try {
    const cookies = await nextCookies()
    const raw =
      cookies.get(MARKETPLACE_LOCALE_COOKIE)?.value ??
      cookies.get("_medusa_locale")?.value
    return normalizeMarketplaceLocale(raw)
  } catch {
    return "uz"
  }
}

export async function setMarketplaceLocale(
  localeInput: string
): Promise<MarketplaceLocale> {
  const locale = normalizeMarketplaceLocale(localeInput)
  const cookies = await nextCookies()
  cookies.set(MARKETPLACE_LOCALE_COOKIE, locale, {
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })

  // Also keep Medusa's locale cookie in sync for cart/storefront compatibility
  try {
    await setLocaleCookie(locale === "ru" ? "ru-RU" : "uz-UZ")
  } catch {
    // Non-fatal if cart cookie sync is unavailable
  }

  return locale
}
