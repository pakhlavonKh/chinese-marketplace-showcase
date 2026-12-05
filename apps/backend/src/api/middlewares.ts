import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import {
  AdminSyncProductsSchema,
  AdminTestProviderSchema,
  AdminTranslateProductSchema,
  AdminUpdateMarketplaceConfigSchema,
  MarketplaceSearchQuerySchema,
} from "./marketplace-validators"

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    {
      methods: ["GET"],
      matcher: "/store/marketplace/search",
      middlewares: [
        validateAndTransformQuery(MarketplaceSearchQuerySchema, {
          defaults: [],
          allowed: [],
          isList: true,
        }),
      ],
    },
    {
      methods: ["PUT"],
      matcher: "/admin/marketplace/providers",
      middlewares: [validateAndTransformBody(AdminUpdateMarketplaceConfigSchema)],
    },
    {
      methods: ["POST"],
      matcher: "/admin/marketplace/providers/test",
      middlewares: [validateAndTransformBody(AdminTestProviderSchema)],
    },
    {
      methods: ["POST"],
      matcher: "/admin/marketplace/products/sync",
      middlewares: [validateAndTransformBody(AdminSyncProductsSchema)],
    },
    {
      methods: ["POST"],
      matcher: "/admin/marketplace/products/:id/translate",
      middlewares: [validateAndTransformBody(AdminTranslateProductSchema)],
    },
  ],
})
