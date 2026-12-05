import { z } from "@medusajs/framework/zod"

export const MarketplaceSearchQuerySchema = z.object({
  q: z.string().max(200).optional(),
  category: z.string().max(100).optional(),
  source: z
    .enum(["all", "taobao", "1688", "tmall", "pinduoduo", "alibaba"])
    .optional(),
  sort: z
    .enum(["relevance", "newest", "price_asc", "price_desc"])
    .optional(),
  locale: z.enum(["uz", "ru"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
})

export const AdminUpdateMarketplaceConfigSchema = z.object({
  active_provider: z.enum(["mock", "otapi", "tmapi"]).optional(),
  cny_to_uzs_rate: z.number().positive().optional(),
  china_domestic_shipping_cny: z.number().min(0).optional(),
  service_fee_percent: z.number().min(0).max(100).optional(),
  shipping_estimate_per_kg_uzs: z.number().min(0).optional(),
  default_weight_kg: z.number().positive().max(100).optional(),
  customs_estimate_percent: z.number().min(0).max(100).optional(),
  currency_buffer_percent: z.number().min(0).max(50).optional(),
  business_margin_percent: z.number().min(0).max(200).optional(),
  auto_translate_enabled: z.boolean().optional(),
})

export const AdminTestProviderSchema = z.object({
  provider: z.enum(["mock", "otapi", "tmapi"]).optional(),
})

export const AdminSyncProductsSchema = z.object({
  provider: z.enum(["mock", "otapi", "tmapi"]).optional(),
  limit: z.number().int().min(1).max(100).optional(),
})

export const AdminTranslateProductSchema = z.object({
  mode: z.enum(["openai", "manual"]).default("openai"),
  titleUz: z.string().min(1).optional(),
  descriptionUz: z.string().optional(),
  titleRu: z.string().min(1).optional(),
  descriptionRu: z.string().optional(),
})
