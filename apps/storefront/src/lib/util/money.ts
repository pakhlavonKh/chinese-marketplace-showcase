import { MarketplaceLocale } from "@lib/i18n/types"
import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const formatUzs = (
  amount: number,
  locale: MarketplaceLocale = "uz"
): string => {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0)
  const formattedNumber = new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  })
    .format(rounded)
    .replace(/\u00A0/g, " ")
  return locale === "ru" ? `${formattedNumber} сум` : `${formattedNumber} so'm`
}

export const formatCny = (amount: number): string => {
  const safe = Number.isFinite(amount) ? amount : 0
  return `¥${safe.toFixed(safe % 1 === 0 ? 0 : 2)} CNY`
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "en-US",
}: ConvertToLocaleParams) => {
  if (!currency_code || isEmpty(currency_code)) {
    return amount.toString()
  }

  if (currency_code.toLowerCase() === "uzs") {
    return formatUzs(amount, locale.toLowerCase().startsWith("ru") ? "ru" : "uz")
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency_code,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount)
}
