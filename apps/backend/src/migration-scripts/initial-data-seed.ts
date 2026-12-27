import { MedusaContainer } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"
import {
  RANGE_CATEGORIES,
  toProductInput,
  ZARAH_RANGE,
} from "../lib/zarah-range"

// Payment provider IDs are `pp_{identifier}_{id}` from medusa-config.ts.
const PAYMENT_PROVIDERS = ["pp_paystack_paystack", "pp_globalpay_globalpay"]

export default async function initial_data_seed({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  )

  logger.info("Seeding Zarah Beauty store data...")
  const {
    result: [defaultSalesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        { name: "Online Store", description: "zarabeauty storefront" },
      ],
    },
  })

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        { title: "Storefront", type: "publishable", created_by: "" },
      ],
    },
  })

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableApiKey.id, add: [defaultSalesChannel.id] },
  })

  await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "Zarah Beauty Clinic & Spa",
          supported_currencies: [{ currency_code: "ngn", is_default: true }],
          default_sales_channel_id: defaultSalesChannel.id,
        },
      ],
    },
  })

  logger.info("Seeding Nigeria region...")
  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Nigeria",
          currency_code: "ngn",
          countries: ["ng"],
          payment_providers: PAYMENT_PROVIDERS,
          metadata: DEFAULT_REGION_STORE_POLICIES,
        },
      ],
    },
  })

  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: "ng", provider_id: "tp_system" }],
  })

  logger.info("Seeding stock location and delivery...")
  const {
    result: [stockLocation],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Lagos Studio",
          address: { city: "Lagos", country_code: "NG", address_1: "" },
        },
      ],
    },
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  // Created by a migration script in core.
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const shippingProfile = shippingProfiles[0]

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Nigeria delivery",
    type: "shipping",
    service_zones: [
      {
        name: "Nigeria",
        geo_zones: [{ country_code: "ng", type: "country" }],
      },
    ],
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  const storeRules = [
    { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
    { attribute: "is_return", value: "false", operator: "eq" as const },
  ]

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Lagos delivery",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Lagos",
          description: "Delivered within Lagos in 1-2 working days.",
          code: "lagos",
        },
        prices: [
          { currency_code: "ngn", amount: 3500 },
          { region_id: region.id, amount: 3500 },
        ],
        rules: storeRules,
      },
      {
        name: "Nationwide delivery",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Nationwide",
          description: "Delivered across Nigeria in 3-5 working days.",
          code: "nationwide",
        },
        prices: [
          { currency_code: "ngn", amount: 6500 },
          { region_id: region.id, amount: 6500 },
        ],
        rules: storeRules,
      },
      {
        name: "Pick up at the spa",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Pick up",
          description: "Collect from the clinic once we confirm it's ready.",
          code: "pickup",
        },
        prices: [
          { currency_code: "ngn", amount: 0 },
          { region_id: region.id, amount: 0 },
        ],
        rules: storeRules,
      },
    ],
  })

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: stockLocation.id, add: [defaultSalesChannel.id] },
  })

  logger.info("Seeding categories and products...")
  const { result: categories } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: RANGE_CATEGORIES.map((c) => ({ ...c, is_active: true })),
    },
  })

  await createProductsWorkflow(container).run({
    input: {
      products: ZARAH_RANGE.map((product) =>
        toProductInput(product, {
          categoryId: (name) => categories.find((c) => c.name === name)!.id,
          shippingProfileId: shippingProfile.id,
          salesChannelId: defaultSalesChannel.id,
        })
      ),
    },
  })

  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  })

  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: inventoryItems.map((item) => ({
        location_id: stockLocation.id,
        stocked_quantity: 100,
        inventory_item_id: item.id,
      })),
    },
  })

  logger.info("Finished seeding Zarah Beauty store data.")
}
