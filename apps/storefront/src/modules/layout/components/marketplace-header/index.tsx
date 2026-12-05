"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { MagnifyingGlass, User } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname, useRouter } from "next/navigation"
import React, { FormEvent, useState } from "react"
import MarketplaceLanguageSelector from "../marketplace-language-selector"

export default function MarketplaceHeaderContent({
  sideMenu,
  cartSlot,
}: {
  sideMenu: React.ReactNode
  cartSlot: React.ReactNode
}) {
  const { t } = useMarketplaceLocale()
  const { countryCode } = useParams<{ countryCode: string }>()
  const pathname = usePathname()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")

  const safeCountry = countryCode || "uz"

  const navItems = [
    { href: "/", label: t.nav.home, match: `/${safeCountry}` },
    {
      href: "/categories",
      label: t.nav.categories,
      match: `/${safeCountry}/categories`,
    },
    { href: "/store", label: t.nav.products, match: `/${safeCountry}/store` },
    {
      href: "/how-it-works",
      label: t.nav.howItWorks,
      match: `/${safeCountry}/how-it-works`,
    },
    {
      href: "/account/orders",
      label: t.nav.myOrders,
      match: `/${safeCountry}/account/orders`,
    },
  ]

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) {
      router.push(`/${safeCountry}/store`)
      return
    }
    router.push(`/${safeCountry}/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="sticky top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="bg-indigo-950 text-indigo-100 text-[11px] sm:text-xs py-1.5 px-4">
        <div className="content-container flex items-center justify-between gap-4">
          <span className="truncate font-medium">{t.brand.tagline}</span>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-900/90 px-2.5 py-0.5 text-[11px] font-medium text-indigo-100 border border-indigo-700/60">
              {t.brand.routeBadge} · UZS
            </span>
          </div>
        </div>
      </div>

      <header className="content-container py-3">
        <div className="flex items-center justify-between gap-3 lg:gap-6">
          {/* Mobile menu + Brand logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="lg:hidden">{sideMenu}</div>
            <LocalizedClientLink
              href="/"
              className="flex items-center gap-2.5 group"
              data-testid="nav-store-link"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-sm shadow-sm group-hover:shadow-indigo-200 transition-shadow">
                SB
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                  {t.brand.name}
                </span>
                <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-indigo-600">
                  Taobao · 1688 · Tmall
                </span>
              </span>
            </LocalizedClientLink>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl items-center rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
            role="search"
          >
            <MagnifyingGlass className="h-4 w-4 text-slate-400 shrink-0 mr-2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              aria-label={t.nav.searchPlaceholder}
              data-testid="header-search-input"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1"
            />
            <button
              type="submit"
              className="ml-2 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors shrink-0"
              data-testid="header-search-submit"
            >
              {t.nav.searchButton}
            </button>
          </form>

          {/* Right controls: Currency, Language, Account, Cart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span
              className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              title="Uzbekistani Som"
              data-testid="currency-indicator"
            >
              UZS
            </span>

            <MarketplaceLanguageSelector />

            <LocalizedClientLink
              href="/account"
              aria-label={t.nav.account}
              data-testid="nav-account-link"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              <User className="h-4 w-4" />
              <span className="hidden xl:inline">{t.nav.account}</span>
            </LocalizedClientLink>

            {cartSlot}
          </div>
        </div>

        {/* Mobile search row */}
        <form
          onSubmit={handleSearch}
          className="mt-2.5 flex md:hidden items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 focus-within:border-indigo-500 focus-within:bg-white"
          role="search"
        >
          <MagnifyingGlass className="h-4 w-4 text-slate-400 shrink-0 mr-2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            aria-label={t.nav.searchPlaceholder}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1"
          />
          <button
            type="submit"
            className="ml-2 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
          >
            {t.nav.searchButton}
          </button>
        </form>

        {/* Primary desktop navigation row */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100"
        >
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === `/${safeCountry}` || pathname === "/"
                  : pathname?.startsWith(item.match)
              return (
                <li key={item.href}>
                  <LocalizedClientLink
                    href={item.href}
                    className={clx(
                      "px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-indigo-50 text-indigo-700 font-semibold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                    )}
                  >
                    {item.label}
                  </LocalizedClientLink>
                </li>
              )
            })}
          </ul>
          <span className="text-xs text-slate-500">{t.brand.demoBanner}</span>
        </nav>
      </header>
    </div>
  )
}
