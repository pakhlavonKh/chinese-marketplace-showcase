import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { ProviderName } from "../../../../../modules/marketplace/types"
import syncMarketplaceCatalogWorkflow from "../../../../../workflows/sync-marketplace-catalog"

type SyncBody = {
  provider?: ProviderName
  limit?: number
}

export async function POST(req: MedusaRequest<SyncBody>, res: MedusaResponse) {
  const body = (req.validatedBody ?? req.body ?? {}) as SyncBody
  const { result } = await syncMarketplaceCatalogWorkflow(req.scope).run({
    input: {
      provider: body.provider,
      limit: body.limit,
    },
  })

  res.status(200).json(result)
}
