import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { MARKETPLACE_MODULE } from "../modules/marketplace"
import MarketplaceModuleService from "../modules/marketplace/service"
import type { ProviderName } from "../modules/marketplace/types"

export type UpdateMarketplaceConfigInput = {
  active_provider?: ProviderName
  cny_to_uzs_rate?: number
  china_domestic_shipping_cny?: number
  service_fee_percent?: number
  shipping_estimate_per_kg_uzs?: number
  default_weight_kg?: number
  customs_estimate_percent?: number
  currency_buffer_percent?: number
  business_margin_percent?: number
  auto_translate_enabled?: boolean
}

const updateMarketplaceConfigStep = createStep(
  "update-marketplace-config",
  async (input: UpdateMarketplaceConfigInput, { container }) => {
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

    const previous = await marketplaceService.getOrCreateConfig()
    const updated = await marketplaceService.updateMarketplaceSettings(input)

    return new StepResponse(updated, {
      active_provider: previous.active_provider,
      cny_to_uzs_rate: previous.cny_to_uzs_rate,
      china_domestic_shipping_cny: previous.china_domestic_shipping_cny,
      service_fee_percent: previous.service_fee_percent,
      shipping_estimate_per_kg_uzs: previous.shipping_estimate_per_kg_uzs,
      default_weight_kg: previous.default_weight_kg,
      customs_estimate_percent: previous.customs_estimate_percent,
      currency_buffer_percent: previous.currency_buffer_percent,
      business_margin_percent: previous.business_margin_percent,
      auto_translate_enabled: previous.auto_translate_enabled,
    })
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)
    await marketplaceService.updateMarketplaceSettings(previous)
  }
)

export const updateMarketplaceConfigWorkflowId = "update-marketplace-config"

export const updateMarketplaceConfigWorkflow = createWorkflow(
  updateMarketplaceConfigWorkflowId,
  (input: UpdateMarketplaceConfigInput) => {
    const config = updateMarketplaceConfigStep(input)
    return new WorkflowResponse(config)
  }
)

export default updateMarketplaceConfigWorkflow
