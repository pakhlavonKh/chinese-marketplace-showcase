import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { MARKETPLACE_MODULE } from "../modules/marketplace"
import MarketplaceModuleService from "../modules/marketplace/service"
import type { ProviderName } from "../modules/marketplace/types"

type TestMarketplaceProviderInput = {
  provider?: ProviderName
}

const testMarketplaceProviderStep = createStep(
  "test-marketplace-provider",
  async (input: TestMarketplaceProviderInput, { container }) => {
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
    const status = await marketplaceService.testProviderConnection(
      input.provider
    )
    return new StepResponse(status)
  }
)

export const testMarketplaceProviderWorkflowId = "test-marketplace-provider"

export const testMarketplaceProviderWorkflow = createWorkflow(
  testMarketplaceProviderWorkflowId,
  (input: TestMarketplaceProviderInput) => {
    const status = testMarketplaceProviderStep(input)
    return new WorkflowResponse(status)
  }
)

export default testMarketplaceProviderWorkflow
