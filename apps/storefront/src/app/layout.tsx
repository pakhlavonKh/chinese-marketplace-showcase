import { MarketplaceLocaleProvider } from "@lib/i18n/context"
import { getMarketplaceLocale } from "@lib/i18n/server"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: "SilkBridge.uz — Xitoy → O'zbekiston Marketpleysi",
    template: "%s | SilkBridge.uz",
  },
  description:
    "Taobao, 1688, Tmall, Pinduoduo va Alibaba mahsulotlarini O'zbekistonga shaffof UZS narxlarda buyurtma qiling.",
}

export default async function RootLayout(props: {
  children: React.ReactNode
}) {
  const locale = await getMarketplaceLocale()

  return (
    <html lang={locale} data-mode="light">
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body className="bg-[#F8FAFC] text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        <MarketplaceLocaleProvider initialLocale={locale}>
          <main className="relative min-h-screen">{props.children}</main>
        </MarketplaceLocaleProvider>
      </body>
    </html>
  )
}
