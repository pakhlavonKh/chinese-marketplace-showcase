import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MARKETPLACE_MODULE } from "../../../../modules/marketplace"
import MarketplaceModuleService from "../../../../modules/marketplace/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

  const synced = await marketplaceService.listSyncedMarketplaceProducts()

  if (synced.length > 0) {
    res.status(200).json({
      products: synced,
      count: synced.length,
      synced: true,
    })
    return
  }

  // When no rows have been persisted via sync yet, preview the configured provider catalog
  const overview = await marketplaceService.getProviderOverview()
  if (overview.activeProvider === "mock") {
    const preview = await marketplaceService.searchCatalog({ limit: 50 })
    res.status(200).json({
      products: preview.products,
      count: preview.total,
      synced: false,
      message:
        "Showing unsynced mock catalog preview. Click 'Sync Catalog' to persist products into Medusa.",
    })
    return
  }

  res.status(200).json({
    products: [],
    count: 0,
    synced: false,
  })
}
