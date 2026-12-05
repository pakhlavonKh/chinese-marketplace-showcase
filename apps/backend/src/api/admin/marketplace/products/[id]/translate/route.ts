import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import translateMarketplaceProductWorkflow from "../../../../../../workflows/translate-marketplace-product"

type TranslateBody = {
  mode: "openai" | "manual"
  titleUz?: string
  descriptionUz?: string
  titleRu?: string
  descriptionRu?: string
}

export async function POST(
  req: MedusaRequest<TranslateBody>,
  res: MedusaResponse
) {
  const { id } = req.params
  const body = (req.validatedBody ?? req.body ?? {
    mode: "openai",
  }) as TranslateBody

  const { result } = await translateMarketplaceProductWorkflow(req.scope).run({
    input: {
      productId: id,
      mode: body.mode,
      titleUz: body.titleUz,
      descriptionUz: body.descriptionUz,
      titleRu: body.titleRu,
      descriptionRu: body.descriptionRu,
    },
  })

  res.status(200).json({ product: result })
}
