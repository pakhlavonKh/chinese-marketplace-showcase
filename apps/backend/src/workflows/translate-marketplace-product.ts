import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { MARKETPLACE_MODULE } from "../modules/marketplace"
import MarketplaceModuleService from "../modules/marketplace/service"

export type TranslateMarketplaceProductInput = {
  productId: string
  mode: "openai" | "manual"
  titleUz?: string
  descriptionUz?: string
  titleRu?: string
  descriptionRu?: string
}

const translateMarketplaceProductStep = createStep(
  "translate-marketplace-product",
  async (input: TranslateMarketplaceProductInput, { container }) => {
    const marketplaceService =
      container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

    const updated = await marketplaceService.translateOrUpdateProduct(
      input.productId,
      {
        mode: input.mode,
        titleUz: input.titleUz,
        descriptionUz: input.descriptionUz,
        titleRu: input.titleRu,
        descriptionRu: input.descriptionRu,
      }
    )

    if (updated.medusaProductId) {
      await updateProductsWorkflow(container).run({
        input: {
          selector: { id: updated.medusaProductId },
          update: {
            title: updated.titleUz || updated.originalTitleZh,
            description:
              updated.descriptionUz || updated.originalDescriptionZh,
            metadata: {
              marketplace_source: updated.source,
              external_id: updated.externalId,
              category_slug: updated.categorySlug,
              original_title_zh: updated.originalTitleZh,
              original_description_zh: updated.originalDescriptionZh,
              title_uz: updated.titleUz,
              description_uz: updated.descriptionUz,
              title_ru: updated.titleRu,
              description_ru: updated.descriptionRu,
              original_price_cny: updated.originalPriceCny,
              pricing_breakdown: updated.pricingBreakdown,
              specifications: updated.specifications,
              original_url: updated.originalUrl,
              translation_status: updated.translationStatus,
              is_demo: updated.isDemo,
              provider_name: updated.providerName,
            },
          },
        },
      })
    }

    return new StepResponse(updated)
  }
)

export const translateMarketplaceProductWorkflowId =
  "translate-marketplace-product"

export const translateMarketplaceProductWorkflow = createWorkflow(
  translateMarketplaceProductWorkflowId,
  (input: TranslateMarketplaceProductInput) => {
    const product = translateMarketplaceProductStep(input)
    return new WorkflowResponse(product)
  }
)

export default translateMarketplaceProductWorkflow
