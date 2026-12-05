import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import syncMarketplaceCatalogWorkflow from "../workflows/sync-marketplace-catalog"

/**
 * Seeds Uzbekistan region (UZS), marketplace categories, and all 16 curated
 * Chinese cross-border demo products into both Medusa Product/Pricing and
 * the Marketplace module.
 *
 * Run: pnpm exec medusa exec ./src/scripts/seed-marketplace.ts
 */
export default async function seedMarketplace({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  logger.info(
    "Seeding Uzbekistan marketplace region and demo Chinese catalog..."
  )

  const { result } = await syncMarketplaceCatalogWorkflow(container).run({
    input: {
      provider: "mock",
      limit: 50,
    },
  })

  logger.info(
    `Marketplace seed completed: ${result.syncedCount} product(s) synced (provider=${result.provider}, isDemo=${result.isDemo}).`
  )
}
