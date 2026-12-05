"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions } from "./cookies"

const FALLBACK_UZ_REGION: HttpTypes.StoreRegion = {
  id: "reg_uz_showcase",
  name: "Uzbekistan",
  currency_code: "uzs",
  automatic_taxes: false,
  countries: [
    {
      id: "uz",
      iso_2: "uz",
      iso_3: "uzb",
      num_code: "860",
      name: "UZBEKISTAN",
      display_name: "Uzbekistan",
    },
  ],
} as HttpTypes.StoreRegion

export const listRegions = async (): Promise<HttpTypes.StoreRegion[]> => {
  const next = {
    ...(await getCacheOptions("regions")),
  }

  try {
    const { regions } = await sdk.client.fetch<{
      regions: HttpTypes.StoreRegion[]
    }>(`/store/regions`, {
      method: "GET",
      next,
      cache: "no-store",
    })
    return regions?.length ? regions : [FALLBACK_UZ_REGION]
  } catch {
    return [FALLBACK_UZ_REGION]
  }
}

export const retrieveRegion = async (
  id: string
): Promise<HttpTypes.StoreRegion | null> => {
  const next = {
    ...(await getCacheOptions(["regions", id].join("-"))),
  }

  try {
    const { region } = await sdk.client.fetch<{
      region: HttpTypes.StoreRegion
    }>(`/store/regions/${id}`, {
      method: "GET",
      next,
      cache: "no-store",
    })
    return region
  } catch {
    return id === FALLBACK_UZ_REGION.id ? FALLBACK_UZ_REGION : null
  }
}

const regionMap = new Map<string, HttpTypes.StoreRegion>()

export const getRegion = async (countryCode: string) => {
  const normalized = countryCode?.toLowerCase() || "uz"

  const regions = await listRegions()

  regionMap.clear()
  regions.forEach((region) => {
    region.countries?.forEach((c) => {
      if (c?.iso_2) {
        regionMap.set(c.iso_2.toLowerCase(), region)
      }
    })
  })

  return (
    regionMap.get(normalized) ??
    regionMap.get("uz") ??
    regions[0] ??
    FALLBACK_UZ_REGION
  )
}
