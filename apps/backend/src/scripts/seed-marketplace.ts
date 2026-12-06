import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  deleteProductCategoriesWorkflow,
  deleteProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import { MARKETPLACE_MODULE } from "../modules/marketplace"
import { getEnvMarketplaceProvider } from "../modules/marketplace/providers/registry"
import MarketplaceModuleService from "../modules/marketplace/service"
import syncMarketplaceCatalogWorkflow from "../workflows/sync-marketplace-catalog"

const STARTER_MOCK_HANDLES = new Set([
  "t-shirt",
  "sweatshirt",
  "sweatpants",
  "shorts",
])

const STARTER_CATEGORY_HANDLES = new Set([
  "shirts",
  "sweatshirts",
  "pants",
  "merch",
])

/**
 * Purges any legacy demo/mock products and starter categories, then seeds the
 * Uzbekistan region (UZS), marketplace categories, and live products from the
 * configured Chinese marketplace API provider (OTAPI / TMAPI).
 *
 * Run: pnpm exec medusa exec ./src/scripts/seed-marketplace.ts
 */
export default async function seedMarketplace({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const marketplaceService =
    container.resolve<MarketplaceModuleService>(MARKETPLACE_MODULE)

  const demoRows = (await marketplaceService.listMarketplaceProducts(
    {},
    { take: 250 }
  )) as unknown as Array<{
    id: string
    is_demo?: boolean
    provider_name?: string
    medusa_product_id?: string | null
  }>

  const demoProductIdsToRemove = new Set<string>()
  const demoMpIds: string[] = []
  for (const row of demoRows) {
    if (row.is_demo || row.provider_name === "mock") {
      demoMpIds.push(row.id)
      if (row.medusa_product_id) {
        demoProductIdsToRemove.add(row.medusa_product_id)
      }
    }
  }

  const { data: allMedusaProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  })
  for (const prod of allMedusaProducts) {
    if (
      prod.handle &&
      (STARTER_MOCK_HANDLES.has(prod.handle) || prod.handle.startsWith("mk-"))
    ) {
      demoProductIdsToRemove.add(prod.id)
    }
  }

  if (demoProductIdsToRemove.size > 0) {
    const ids = Array.from(demoProductIdsToRemove)
    logger.info(`Removing ${ids.length} legacy mock/starter Medusa product(s)...`)
    await deleteProductsWorkflow(container).run({ input: { ids } })
  }

  if (demoMpIds.length > 0) {
    logger.info(
      `Removing ${demoMpIds.length} legacy mock row(s) from marketplace_product...`
    )
    await marketplaceService.deleteMarketplaceProducts(demoMpIds)
  }

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle", "name"],
  })
  const starterCategoryIds = categories
    .filter(
      (c) =>
        (c.handle && STARTER_CATEGORY_HANDLES.has(c.handle)) ||
        (c.name && STARTER_CATEGORY_HANDLES.has(c.name.toLowerCase()))
    )
    .map((c) => c.id)
  if (starterCategoryIds.length > 0) {
    logger.info(
      `Removing ${starterCategoryIds.length} starter merch category(ies)...`
    )
    await deleteProductCategoriesWorkflow(container).run({
      input: starterCategoryIds,
    })
  }

  const provider = getEnvMarketplaceProvider()
  await marketplaceService.updateMarketplaceSettings({
    active_provider: provider,
  })

  logger.info(
    `Syncing live Uzbekistan marketplace catalog from provider="${provider}"...`
  )

  const { result } = await syncMarketplaceCatalogWorkflow(container).run({
    input: {
      provider,
      limit: 15,
    },
  })

  logger.info(
    `Marketplace seed completed: ${result.syncedCount} live product(s) synced (provider=${result.provider}, isDemo=${result.isDemo}).`
  )
}
