"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { setMarketplaceLocale } from "@lib/i18n/server"
import { MarketplaceLocale } from "@lib/i18n/types"
import { clx } from "@modules/common/components/ui"
import { useRouter } from "next/navigation"
import { useTransition } from "react"

export default function MarketplaceLanguageSelector({
  compact = false,
}: {
  compact?: boolean
}) {
  const { locale, t } = useMarketplaceLocale()
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleSelect = (nextLocale: MarketplaceLocale) => {
    if (nextLocale === locale || isPending) {
      return
    }
    startTransition(async () => {
      await setMarketplaceLocale(nextLocale)
      router.refresh()
    })
  }

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
      role="group"
      aria-label={t.nav.languageLabel}
      data-testid="language-selector"
    >
      {(["uz", "ru"] as MarketplaceLocale[]).map((code) => {
        const active = locale === code
        const label = code === "uz" ? (compact ? "UZ" : "O'z") : compact ? "RU" : "Ру"
        return (
          <button
            key={code}
            type="button"
            disabled={isPending}
            onClick={() => handleSelect(code)}
            data-testid={`lang-btn-${code}`}
            aria-pressed={active}
            className={clx(
              "px-2.5 py-1 text-xs font-semibold rounded-md transition-all",
              active
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
