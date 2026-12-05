"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import { HttpTypes } from "@medusajs/types"
import UnderlineLink from "@modules/common/components/interactive-link"
import React from "react"
import AccountNav from "../components/account-nav"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  const { t } = useMarketplaceLocale()

  return (
    <div className="flex-1 py-8 small:py-12" data-testid="account-page">
      <div className="content-container max-w-5xl mx-auto">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 flex flex-col">
          <div className="grid grid-cols-1 small:grid-cols-[220px_1fr] gap-8 pb-10">
            <div>{customer && <AccountNav customer={customer} />}</div>
            <div className="flex-1 min-w-0">{children}</div>
          </div>
          <div className="flex flex-col small:flex-row items-start small:items-center justify-between border-t border-slate-100 pt-8 gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-1">
                {t.howItWorksPage.title}
              </h3>
              <span className="text-sm text-slate-600">
                {t.howItWorksPage.subtitle}
              </span>
            </div>
            <div className="shrink-0">
              <UnderlineLink href="/how-it-works">
                {t.nav.howItWorks}
              </UnderlineLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
