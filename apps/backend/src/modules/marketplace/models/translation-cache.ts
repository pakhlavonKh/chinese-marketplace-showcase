import { model } from "@medusajs/framework/utils"

const TranslationCache = model.define("translation_cache", {
  id: model.id().primaryKey(),
  cache_key: model.text().unique(),
  source_text: model.text(),
  text_uz: model.text(),
  text_ru: model.text(),
  provider: model.text().default("openai"),
  is_manual_override: model.boolean().default(false),
})

export default TranslationCache
