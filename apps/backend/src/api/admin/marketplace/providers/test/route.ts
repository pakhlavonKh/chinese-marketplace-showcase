import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { ProviderName } from "../../../../../modules/marketplace/types"
import testMarketplaceProviderWorkflow from "../../../../../workflows/test-marketplace-provider"

type TestProviderBody = {
  provider?: ProviderName
}

export async function POST(
  req: MedusaRequest<TestProviderBody>,
  res: MedusaResponse
) {
  const body = (req.validatedBody ?? req.body ?? {}) as TestProviderBody
  const { result } = await testMarketplaceProviderWorkflow(req.scope).run({
    input: {
      provider: body.provider,
    },
  })

  res.status(200).json({ status: result })
}
