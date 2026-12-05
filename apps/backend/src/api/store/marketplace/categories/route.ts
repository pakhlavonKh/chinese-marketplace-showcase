import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MARKETPLACE_MODULE } from "../../../../modules/marketplace"
import MarketplaceModuleService from "../../../../modules/marketplace/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

  try {
    const categories = await marketplaceService.getCatalogCategories()
    res.status(200).json({ categories })
  } catch (error) {
    logger.error(
      `Marketplace categories lookup failed: ${error instanceof Error ? error.message : String(error)}`
    )
    res.status(502).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve marketplace categories",
    })
  }
}
