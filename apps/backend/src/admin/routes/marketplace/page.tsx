import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Alert,
  Badge,
  Button,
  Container,
  Drawer,
  Heading,
  Input,
  Label,
  Select,
  StatusBadge,
  Switch,
  Table,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"

type ProviderName = "mock" | "otapi" | "tmapi"

type MarketplaceConfig = {
  id: string
  key: string
  active_provider: ProviderName
  cny_to_uzs_rate: number
  china_domestic_shipping_cny: number
  service_fee_percent: number
  shipping_estimate_per_kg_uzs: number
  default_weight_kg: number
  customs_estimate_percent: number
  currency_buffer_percent: number
  business_margin_percent: number
  auto_translate_enabled: boolean
}

type ProviderStatus = {
  provider: ProviderName
  displayName: string
  configured: boolean
  mode: "demo" | "live" | "unconfigured"
  supportedPlatforms: string[]
  baseUrl: string | null
  hasApiKey: boolean
  verified: boolean
  message: string
  documentationUrl: string
  pendingEndpoints: string[]
  checkedAt: string
}

type ProvidersResponse = {
  config: MarketplaceConfig
  activeProvider: ProviderName
  openaiConfigured: boolean
  providers: ProviderStatus[]
}

type MarketplaceProductRow = {
  id: string
  externalId: string
  source: string
  categorySlug: string
  medusaProductId?: string | null
  originalTitleZh: string
  originalDescriptionZh: string
  titleUz: string | null
  descriptionUz: string | null
  titleRu: string | null
  descriptionRu: string | null
  originalPriceCny: number
  convertedPriceUzs: number
  finalPriceUzs: number
  translationStatus: "pending" | "translated" | "manual" | "failed"
  translationProvider: string | null
  providerName: ProviderName
  isDemo: boolean
  lastSyncedAt: string
}

type ProductsResponse = {
  products: MarketplaceProductRow[]
  count: number
  synced: boolean
  message?: string
}

async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      (data as { message?: string }).message ||
        `Request failed with HTTP ${response.status}`
    )
  }
  return data as T
}

const MarketplaceIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18" />
    <path d="M12 3a14 14 0 0 0 0 18" />
  </svg>
)

const MarketplacePage = () => {
  const queryClient = useQueryClient()

  const [formConfig, setFormConfig] = useState<Partial<MarketplaceConfig>>({})
  const [testResult, setTestResult] = useState<ProviderStatus | null>(null)
  const [editingProduct, setEditingProduct] =
    useState<MarketplaceProductRow | null>(null)
  const [editUzTitle, setEditUzTitle] = useState("")
  const [editUzDesc, setEditUzDesc] = useState("")
  const [editRuTitle, setEditRuTitle] = useState("")
  const [editRuDesc, setEditRuDesc] = useState("")

  const providersQuery = useQuery({
    queryKey: ["admin-marketplace-providers"],
    queryFn: () => adminFetch<ProvidersResponse>("/admin/marketplace/providers"),
  })

  const productsQuery = useQuery({
    queryKey: ["admin-marketplace-products"],
    queryFn: () => adminFetch<ProductsResponse>("/admin/marketplace/products"),
  })

  useEffect(() => {
    if (providersQuery.data?.config) {
      setFormConfig(providersQuery.data.config)
    }
  }, [providersQuery.data?.config])

  const saveConfigMutation = useMutation({
    mutationFn: (payload: Partial<MarketplaceConfig>) =>
      adminFetch<{ config: MarketplaceConfig; overview: ProvidersResponse }>(
        "/admin/marketplace/providers",
        {
          method: "PUT",
          body: JSON.stringify({
            active_provider: payload.active_provider,
            cny_to_uzs_rate: Number(payload.cny_to_uzs_rate),
            china_domestic_shipping_cny: Number(
              payload.china_domestic_shipping_cny
            ),
            service_fee_percent: Number(payload.service_fee_percent),
            shipping_estimate_per_kg_uzs: Number(
              payload.shipping_estimate_per_kg_uzs
            ),
            default_weight_kg: Number(payload.default_weight_kg),
            customs_estimate_percent: Number(payload.customs_estimate_percent),
            currency_buffer_percent: Number(payload.currency_buffer_percent),
            business_margin_percent: Number(payload.business_margin_percent),
            auto_translate_enabled: Boolean(payload.auto_translate_enabled),
          }),
        }
      ),
    onSuccess: () => {
      toast.success("Marketplace configuration saved")
      void queryClient.invalidateQueries({
        queryKey: ["admin-marketplace-providers"],
      })
      void queryClient.invalidateQueries({
        queryKey: ["admin-marketplace-products"],
      })
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Save failed")
    },
  })

  const testProviderMutation = useMutation({
    mutationFn: (provider: ProviderName) =>
      adminFetch<{ status: ProviderStatus }>(
        "/admin/marketplace/providers/test",
        {
          method: "POST",
          body: JSON.stringify({ provider }),
        }
      ),
    onSuccess: (data) => {
      setTestResult(data.status)
      if (data.status.verified) {
        toast.success(`${data.status.displayName}: connection verified`)
      } else {
        toast.warning(data.status.message)
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Test failed")
    },
  })

  const syncMutation = useMutation({
    mutationFn: () =>
      adminFetch<{ syncedCount: number; provider: string; isDemo: boolean }>(
        "/admin/marketplace/products/sync",
        {
          method: "POST",
          body: JSON.stringify({
            provider: formConfig.active_provider ?? "mock",
            limit: 50,
          }),
        }
      ),
    onSuccess: (data) => {
      toast.success(
        `Synced ${data.syncedCount} products from ${data.provider}`
      )
      void queryClient.invalidateQueries({
        queryKey: ["admin-marketplace-products"],
      })
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Catalog sync failed")
    },
  })

  const translateMutation = useMutation({
    mutationFn: (input: {
      id: string
      mode: "openai" | "manual"
      titleUz?: string
      descriptionUz?: string
      titleRu?: string
      descriptionRu?: string
    }) =>
      adminFetch<{ product: MarketplaceProductRow }>(
        `/admin/marketplace/products/${encodeURIComponent(input.id)}/translate`,
        {
          method: "POST",
          body: JSON.stringify({
            mode: input.mode,
            titleUz: input.titleUz,
            descriptionUz: input.descriptionUz,
            titleRu: input.titleRu,
            descriptionRu: input.descriptionRu,
          }),
        }
      ),
    onSuccess: () => {
      toast.success("Translation updated")
      setEditingProduct(null)
      void queryClient.invalidateQueries({
        queryKey: ["admin-marketplace-products"],
      })
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Translation failed")
    },
  })

  const openEditor = (row: MarketplaceProductRow) => {
    setEditingProduct(row)
    setEditUzTitle(row.titleUz ?? "")
    setEditUzDesc(row.descriptionUz ?? "")
    setEditRuTitle(row.titleRu ?? "")
    setEditRuDesc(row.descriptionRu ?? "")
  }

  const overview = providersQuery.data
  const products = productsQuery.data?.products ?? []

  // Live preview of the pricing formula for a 100 CNY / 0.5 kg sample item
  const sampleBase = 100 * (Number(formConfig.cny_to_uzs_rate) || 1800)
  const sampleDomestic =
    (Number(formConfig.china_domestic_shipping_cny) || 12) *
    (Number(formConfig.cny_to_uzs_rate) || 1800)
  const sampleFee =
    sampleBase * ((Number(formConfig.service_fee_percent) || 8) / 100)
  const sampleIntl =
    (Number(formConfig.default_weight_kg) || 0.5) *
    (Number(formConfig.shipping_estimate_per_kg_uzs) || 65000)
  const sampleCustoms =
    sampleBase * ((Number(formConfig.customs_estimate_percent) || 5) / 100)
  const sampleBuffer =
    sampleBase * ((Number(formConfig.currency_buffer_percent) || 2) / 100)
  const sampleSub =
    sampleBase +
    sampleDomestic +
    sampleFee +
    sampleIntl +
    sampleCustoms +
    sampleBuffer
  const sampleFinal = Math.round(
    sampleSub * (1 + (Number(formConfig.business_margin_percent) || 12) / 100)
  )

  return (
    <div className="flex flex-col gap-y-6 pb-10">
      {/* Header Container */}
      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <Heading level="h1">
              China → Uzbekistan Cross-Border Marketplace
            </Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Manage external Chinese aggregator adapters (Mock, OTAPI, TMAPI),
              pricing formulas, and Uzbek/Russian translations.
            </Text>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              color={
                overview?.activeProvider === "mock" ? "purple" : "blue"
              }
            >
              Active: {overview?.activeProvider?.toUpperCase() ?? "MOCK"}
            </Badge>
            <Badge color={overview?.openaiConfigured ? "green" : "orange"}>
              OpenAI:{" "}
              {overview?.openaiConfigured ? "Configured" : "Not configured"}
            </Badge>
          </div>
        </div>
      </Container>

      {/* Provider Selection & Connection Diagnostics */}
      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <Heading level="h2">API Provider Configuration</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Switch between Mock Demo Provider, OTAPI (apidoc.otapi.net), and
              TMAPI (tmapi.top).
            </Text>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={formConfig.active_provider ?? "mock"}
              onValueChange={(val) =>
                setFormConfig((prev) => ({
                  ...prev,
                  active_provider: val as ProviderName,
                }))
              }
            >
              <Select.Trigger className="w-44">
                <Select.Value placeholder="Select provider" />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="mock">mock (Demo Data)</Select.Item>
                <Select.Item value="otapi">otapi (OpenTrade)</Select.Item>
                <Select.Item value="tmapi">tmapi (TMAPI)</Select.Item>
              </Select.Content>
            </Select>
            <Button
              variant="secondary"
              isLoading={testProviderMutation.isPending}
              onClick={() =>
                testProviderMutation.mutate(
                  formConfig.active_provider ?? "mock"
                )
              }
            >
              Test provider connection
            </Button>
            <Button
              isLoading={saveConfigMutation.isPending}
              onClick={() => saveConfigMutation.mutate(formConfig)}
            >
              Save settings
            </Button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {(overview?.providers ?? []).map((p) => (
            <div
              key={p.provider}
              className="rounded-lg border border-ui-border-base p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Text weight="plus">{p.displayName}</Text>
                  <StatusBadge
                    color={
                      p.mode === "demo"
                        ? "purple"
                        : p.configured
                        ? "green"
                        : "orange"
                    }
                  >
                    {p.mode}
                  </StatusBadge>
                </div>
                <Text size="small" className="text-ui-fg-subtle">
                  {p.message}
                </Text>
                <Text size="xsmall" className="text-ui-fg-muted">
                  Platforms: {p.supportedPlatforms.join(", ")}
                </Text>
              </div>
              <div className="pt-2 border-t border-ui-border-base flex items-center justify-between text-xs">
                <span className="text-ui-fg-muted">
                  API Key: {p.hasApiKey ? "Present" : "Not set"}
                </span>
                <a
                  href={p.documentationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ui-fg-interactive hover:underline"
                >
                  Docs
                </a>
              </div>
            </div>
          ))}
        </div>

        {testResult && (
          <div className="px-6 py-4">
            <Alert variant={testResult.verified ? "success" : "warning"}>
              <div className="space-y-1">
                <Text weight="plus">{testResult.displayName}</Text>
                <Text size="small">{testResult.message}</Text>
                {testResult.pendingEndpoints.length > 0 && (
                  <ul className="list-disc pl-5 text-xs mt-1 space-y-0.5">
                    {testResult.pendingEndpoints.map((ep) => (
                      <li key={ep}>{ep}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Alert>
          </div>
        )}
      </Container>

      {/* Pricing Configuration */}
      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <Heading level="h2">Cross-Border Pricing Engine (CNY → UZS)</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Estimated shipping and customs parameters are configurable showcase
              values.
            </Text>
          </div>
          <Badge color="blue">
            Sample 100 CNY (0.5 kg) → {sampleFinal.toLocaleString("en-US")} UZS
          </Badge>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <Label>CNY to UZS Rate</Label>
            <Input
              type="number"
              value={formConfig.cny_to_uzs_rate ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  cny_to_uzs_rate: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>China Domestic Shipping (CNY)</Label>
            <Input
              type="number"
              value={formConfig.china_domestic_shipping_cny ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  china_domestic_shipping_cny: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>Service Fee (%)</Label>
            <Input
              type="number"
              value={formConfig.service_fee_percent ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  service_fee_percent: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>Shipping Estimate per kg (UZS)</Label>
            <Input
              type="number"
              value={formConfig.shipping_estimate_per_kg_uzs ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  shipping_estimate_per_kg_uzs: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>Default Weight (kg)</Label>
            <Input
              type="number"
              step="0.1"
              value={formConfig.default_weight_kg ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  default_weight_kg: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>Estimated Customs (%)</Label>
            <Input
              type="number"
              value={formConfig.customs_estimate_percent ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  customs_estimate_percent: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>Currency Buffer (%)</Label>
            <Input
              type="number"
              value={formConfig.currency_buffer_percent ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  currency_buffer_percent: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <Label>Business Margin (%)</Label>
            <Input
              type="number"
              value={formConfig.business_margin_percent ?? ""}
              onChange={(e) =>
                setFormConfig((p) => ({
                  ...p,
                  business_margin_percent: Number(e.target.value),
                }))
              }
            />
          </div>
        </div>

        <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Switch
              checked={Boolean(formConfig.auto_translate_enabled)}
              onCheckedChange={(checked) =>
                setFormConfig((p) => ({
                  ...p,
                  auto_translate_enabled: checked,
                }))
              }
            />
            <Text size="small">
              Auto-translate pending products via OpenAI during sync (when
              OPENAI_API_KEY is set)
            </Text>
          </div>
          <Button
            isLoading={saveConfigMutation.isPending}
            onClick={() => saveConfigMutation.mutate(formConfig)}
          >
            Update pricing &amp; settings
          </Button>
        </div>
      </Container>

      {/* Imported Products & Translation Overview */}
      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <Heading level="h2">
              Marketplace Products ({products.length})
            </Heading>
            <Text size="small" className="text-ui-fg-subtle">
              {productsQuery.data?.synced
                ? "Synced with Medusa catalog and persisted in PostgreSQL."
                : productsQuery.data?.message ||
                  "Click 'Sync to Medusa' to import products into the Medusa Product catalog."}
            </Text>
          </div>
          <Button
            isLoading={syncMutation.isPending}
            onClick={() => syncMutation.mutate()}
          >
            Sync catalog to Medusa
          </Button>
        </div>

        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Chinese Original / Uzbek</Table.HeaderCell>
              <Table.HeaderCell>Source</Table.HeaderCell>
              <Table.HeaderCell>CNY</Table.HeaderCell>
              <Table.HeaderCell>Final UZS</Table.HeaderCell>
              <Table.HeaderCell>Translation</Table.HeaderCell>
              <Table.HeaderCell>Type</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Actions</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {products.map((product) => (
              <Table.Row key={product.id}>
                <Table.Cell className="max-w-md">
                  <div className="flex flex-col">
                    <Text size="small" weight="plus" className="truncate">
                      {product.titleUz || product.originalTitleZh}
                    </Text>
                    <Text size="xsmall" className="text-ui-fg-subtle truncate">
                      {product.originalTitleZh}
                    </Text>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <Badge color="grey">{product.source}</Badge>
                </Table.Cell>
                <Table.Cell>¥{product.originalPriceCny}</Table.Cell>
                <Table.Cell>
                  {product.finalPriceUzs.toLocaleString("en-US")} UZS
                </Table.Cell>
                <Table.Cell>
                  <StatusBadge
                    color={
                      product.translationStatus === "translated" ||
                      product.translationStatus === "manual"
                        ? "green"
                        : product.translationStatus === "failed"
                        ? "red"
                        : "orange"
                    }
                  >
                    {product.translationStatus}
                  </StatusBadge>
                </Table.Cell>
                <Table.Cell>
                  <Badge color={product.isDemo ? "purple" : "blue"}>
                    {product.isDemo ? "Demo" : "Live"}
                  </Badge>
                </Table.Cell>
                <Table.Cell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="small"
                      variant="secondary"
                      disabled={!productsQuery.data?.synced}
                      onClick={() => openEditor(product)}
                    >
                      Edit translations
                    </Button>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Container>

      {/* Manual Translation & OpenAI Re-translate Drawer */}
      <Drawer
        open={Boolean(editingProduct)}
        onOpenChange={(open) => {
          if (!open) setEditingProduct(null)
        }}
      >
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>Edit Product Translations</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body className="space-y-4 overflow-y-auto">
            {editingProduct && (
              <>
                <div className="rounded-md bg-ui-bg-subtle p-3 space-y-1">
                  <Text size="xsmall" weight="plus">
                    Original Chinese (zh-CN)
                  </Text>
                  <Text size="small">{editingProduct.originalTitleZh}</Text>
                  <Text size="xsmall" className="text-ui-fg-subtle">
                    {editingProduct.originalDescriptionZh}
                  </Text>
                </div>

                <div>
                  <Label>Uzbek Title (Latin)</Label>
                  <Input
                    value={editUzTitle}
                    onChange={(e) => setEditUzTitle(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Uzbek Description (Latin)</Label>
                  <Textarea
                    rows={3}
                    value={editUzDesc}
                    onChange={(e) => setEditUzDesc(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Russian Title</Label>
                  <Input
                    value={editRuTitle}
                    onChange={(e) => setEditRuTitle(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Russian Description</Label>
                  <Textarea
                    rows={3}
                    value={editRuDesc}
                    onChange={(e) => setEditRuDesc(e.target.value)}
                  />
                </div>
              </>
            )}
          </Drawer.Body>
          <Drawer.Footer className="flex flex-wrap justify-between gap-2">
            <Button
              variant="secondary"
              disabled={!overview?.openaiConfigured || !editingProduct}
              isLoading={translateMutation.isPending}
              onClick={() => {
                if (editingProduct) {
                  translateMutation.mutate({
                    id: editingProduct.id,
                    mode: "openai",
                  })
                }
              }}
            >
              Translate with OpenAI
            </Button>
            <div className="flex gap-2">
              <Drawer.Close asChild>
                <Button variant="secondary">Cancel</Button>
              </Drawer.Close>
              <Button
                isLoading={translateMutation.isPending}
                onClick={() => {
                  if (editingProduct) {
                    translateMutation.mutate({
                      id: editingProduct.id,
                      mode: "manual",
                      titleUz: editUzTitle,
                      descriptionUz: editUzDesc,
                      titleRu: editRuTitle,
                      descriptionRu: editRuDesc,
                    })
                  }
                }}
              >
                Save manual override
              </Button>
            </div>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Marketplace",
  icon: MarketplaceIcon,
})

export default MarketplacePage
