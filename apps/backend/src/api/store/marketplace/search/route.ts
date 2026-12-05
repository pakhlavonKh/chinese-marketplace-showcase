import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MARKETPLACE_MODULE } from "../../../../modules/marketplace"
import MarketplaceModuleService from "../../../../modules/marketplace/service"
import type {
  MarketplaceSortOption,
  MarketplaceSource,
} from "../../../../modules/marketplace/types"

type SearchQuery = {
  q?: string
  category?: string
  source?: MarketplaceSource | "all"
  sort?: MarketplaceSortOption
  locale?: "uz" | "ru"
  limit?: number
  offset?: number
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

  const query = (req.validatedQuery ?? req.query) as SearchQuery

  try {
    const result = await marketplaceService.searchCatalog({
      query: query.q,
      category: query.category,
      source: query.source,
      sort: query.sort,
      locale: query.locale,
      limit: query.limit ? Number(query.limit) : undefined,
      offset: query.offset ? Number(query.offset) : undefined,
    })

    res.status(200).json(result)
  } catch (error) {
    logger.error(
      `Marketplace search failed: ${error instanceof Error ? error.message : String(error)}`
    )
    res.status(502).json({
      message:
        error instanceof Error
          ? error.message
          : "Marketplace provider search failed",
    })
  }
}
