import { model } from "@medusajs/framework/utils"
import type {
  NormalizedMarketplaceVariant,
  NormalizedSpecification,
  PricingBreakdown,
} from "../types"

const MarketplaceProduct = model.define("marketplace_product", {
  id: model.id().primaryKey(),
  external_id: model.text(),
  source: model.text(),
  category_slug: model.text().default("electronics"),
  medusa_product_id: model.text().nullable(),
  medusa_handle: model.text().nullable(),
  original_title_zh: model.text(),
  original_description_zh: model.text().default(""),
  title_uz: model.text().nullable(),
  description_uz: model.text().nullable(),
  title_ru: model.text().nullable(),
  description_ru: model.text().nullable(),
  images: model.json<string[]>(),
  original_price_cny: model.float(),
  converted_price_uzs: model.float(),
  final_price_uzs: model.float(),
  pricing_breakdown: model.json<PricingBreakdown>().nullable(),
  variants: model.json<NormalizedMarketplaceVariant[]>(),
  specifications: model.json<NormalizedSpecification[]>(),
  stock_status: model.text().default("unknown"),
  weight_kg: model.float().nullable(),
  original_url: model.text(),
  translation_status: model
    .enum(["pending", "translated", "manual", "failed"])
    .default("pending"),
  translation_provider: model.text().nullable(),
  provider_name: model.text().default("otapi"),
  is_demo: model.boolean().default(false),
  last_synced_at: model.dateTime().nullable(),
})

export default MarketplaceProduct
