import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MARKETPLACE_MODULE } from "../../../../../modules/marketplace"
import MarketplaceModuleService from "../../../../../modules/marketplace/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
  const { id } = req.params

  try {
    const product = await marketplaceService.getCatalogProduct(id)
    if (!product) {
      res.status(404).json({
        message: `Marketplace product "${id}" was not found`,
      })
      return
    }

    res.status(200).json({ product })
  } catch (error) {
    logger.error(
      `Marketplace product lookup failed for ${id}: ${error instanceof Error ? error.message : String(error)}`
    )
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to load marketplace product",
    })
  }
}
