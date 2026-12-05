import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MARKETPLACE_MODULE } from "../../../../modules/marketplace"
import MarketplaceModuleService from "../../../../modules/marketplace/service"
import updateMarketplaceConfigWorkflow, {
  type UpdateMarketplaceConfigInput,
} from "../../../../workflows/update-marketplace-config"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

  const overview = await marketplaceService.getProviderOverview()
  res.status(200).json(overview)
}

export async function PUT(
  req: MedusaRequest<UpdateMarketplaceConfigInput>,
  res: MedusaResponse
) {
  const input = (req.validatedBody ?? req.body ?? {}) as UpdateMarketplaceConfigInput
  const { result } = await updateMarketplaceConfigWorkflow(req.scope).run({
    input,
  })

  const marketplaceService =
    req.scope.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
  const overview = await marketplaceService.getProviderOverview()

  res.status(200).json({
    config: result,
    overview,
  })
}
