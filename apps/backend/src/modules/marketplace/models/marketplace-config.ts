import { model } from "@medusajs/framework/utils"

const MarketplaceConfig = model.define("marketplace_config", {
  id: model.id().primaryKey(),
  key: model.text().unique(),
  active_provider: model.enum(["mock", "otapi", "tmapi"]).default("mock"),
  cny_to_uzs_rate: model.float().default(1800),
  china_domestic_shipping_cny: model.float().default(12),
  service_fee_percent: model.float().default(8),
  shipping_estimate_per_kg_uzs: model.float().default(65000),
  default_weight_kg: model.float().default(0.5),
  customs_estimate_percent: model.float().default(5),
  currency_buffer_percent: model.float().default(2),
  business_margin_percent: model.float().default(12),
  auto_translate_enabled: model.boolean().default(true),
})

export default MarketplaceConfig
