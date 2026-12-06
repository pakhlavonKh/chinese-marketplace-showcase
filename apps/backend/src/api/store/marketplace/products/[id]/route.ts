import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MARKETPLACE_MODULE } from "../../../../../modules/marketplace"
import MarketplaceModuleService from "../../../../../modules/marketplace/service"
import { syncLiveMarketplaceProductWorkflow } from "../../../../../workflows/sync-marketplace-catalog"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
  const { id } = req.params

  try {
    let product = await marketplaceService.getCatalogProduct(id)
    if (!product) {
      res.status(404).json({
        message: `Marketplace product "${id}" was not found`,
      })
      return
    }

    // Automatically persist live API products into Medusa so Cart & Checkout work out of the box
    if (!product.medusaProductId && !product.isDemo) {
      try {
        const { result } = await syncLiveMarketplaceProductWorkflow(
          req.scope
        ).run({
          input: { product },
        })
        if (result.products?.[0]) {
          product = result.products[0]
        }
      } catch (syncError) {
        logger.warn(
          `On-demand sync skipped for ${id}: ${syncError instanceof Error ? syncError.message : String(syncError)}`
        )
      }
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
