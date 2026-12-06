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

  try {
    const preview = await marketplaceService.searchCatalog({ limit: 20 })
    res.status(200).json({
      products: preview.products,
      count: preview.total,
      synced: false,
      message:
        "Showing live API search preview. Click 'Sync Catalog' to import products and variants into Medusa.",
    })
  } catch {
    res.status(200).json({
      products: [],
      count: 0,
      synced: false,
    })
  }
}
