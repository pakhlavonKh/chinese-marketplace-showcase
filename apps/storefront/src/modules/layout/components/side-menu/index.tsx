"use client"

import { Popover, PopoverButton, PopoverPanel, Transition } from "@headlessui/react"
import { useMarketplaceLocale } from "@lib/i18n/context"
import { Locale } from "@lib/data/locales"
import { BarsThree, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import { Fragment } from "react"
import MarketplaceLanguageSelector from "../marketplace-language-selector"

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
}

const SideMenu = ({ regions: _regions }: SideMenuProps) => {
  const { t } = useMarketplaceLocale()

  const menuItems = [
    { name: t.nav.home, href: "/" },
    { name: t.nav.categories, href: "/categories" },
    { name: t.nav.products, href: "/store" },
    { name: t.nav.howItWorks, href: "/how-it-works" },
    { name: t.nav.myOrders, href: "/account/orders" },
    { name: t.nav.account, href: "/account" },
    { name: t.nav.cart, href: "/cart" },
  ]

  return (
    <div className="flex items-center">
      <Popover className="flex">
        {({ open, close }) => (
          <>
            <PopoverButton
              data-testid="nav-menu-button"
              aria-label={t.nav.menu}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 focus:outline-none"
            >
              <BarsThree className="h-5 w-5" />
            </PopoverButton>

            {open && (
              <div
                className="fixed inset-0 z-[50] bg-slate-900/40 backdrop-blur-xs pointer-events-auto"
                onClick={close}
                data-testid="side-menu-backdrop"
              />
            )}

            <Transition
              show={open}
              as={Fragment}
              enter="transition ease-out duration-150"
              enterFrom="opacity-0 -translate-x-2"
              enterTo="opacity-100 translate-x-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-x-0"
              leaveTo="opacity-0 -translate-x-2"
            >
              <PopoverPanel className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-[51] bg-white shadow-2xl border-r border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <span className="font-bold text-slate-900">
                      {t.brand.name}
                    </span>
                    <button
                      data-testid="close-menu-button"
                      onClick={close}
                      aria-label={t.nav.close}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <XMark />
                    </button>
                  </div>
                  <ul className="flex flex-col gap-2 mt-5">
                    {menuItems.map((item) => (
                      <li key={item.href}>
                        <LocalizedClientLink
                          href={item.href}
                          className="block rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                          onClick={close}
                        >
                          {item.name}
                        </LocalizedClientLink>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {t.nav.languageLabel}
                    </span>
                    <MarketplaceLanguageSelector compact />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      UZS
                    </span>
                    <span className="text-xs font-semibold text-indigo-700">
                      {t.currencyLabel}
                    </span>
                  </div>
                  <Text className="text-xs text-slate-400">
                    © {new Date().getFullYear()} {t.footer.copyright}
                  </Text>
                </div>
              </PopoverPanel>
            </Transition>
          </>
        )}
      </Popover>
    </div>
  )
}

export default SideMenu
