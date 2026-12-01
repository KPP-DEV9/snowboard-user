"use server"

import { cache } from "react"
import { api, PaginatedData } from "@/lib/api"
import { District, Nation, Province } from "@/types/model"

export interface GetNationsParams {
  page?: number
  limit?: number
  search?: string
}

export interface GetProvincesParams {
  page?: number
  limit?: number
  nation_id?: string
  search?: string
}

export interface GetDistrictsParams {
  page?: number
  limit?: number
  nation_id?: string
  province_id?: string
  search?: string
}

function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data as T[]
  }
  if (data && typeof data === "object" && "data" in data) {
    const nested = (data as { data?: unknown }).data
    if (Array.isArray(nested)) {
      return nested as T[]
    }
  }
  return []
}

export async function getNations(params: GetNationsParams = {}): Promise<{
  success: boolean
  data: Nation[]
  error?: string
}> {
  try {
    const res = await api.nations.getAll<PaginatedData<Nation> | Nation[]>({
      page: params.page ?? 1,
      limit: params.limit ?? 100,
      search: params.search,
    })

    if (!res.success) {
      return {
        success: false,
        data: [],
        error: res.message || "Failed to fetch nations",
      }
    }

    return {
      success: true,
      data: extractList<Nation>(res.data),
    }
  } catch (error: unknown) {
    return {
      success: false,
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch nations",
    }
  }
}

export async function getProvinces(params: GetProvincesParams = {}): Promise<{
  success: boolean
  data: Province[]
  error?: string
}> {
  try {
    const res = await api.provinces.getAll<PaginatedData<Province> | Province[]>({
      page: params.page ?? 1,
      limit: params.limit ?? 100,
      nation_id: params.nation_id,
      search: params.search,
    })

    if (!res.success) {
      return {
        success: false,
        data: [],
        error: res.message || "Failed to fetch provinces",
      }
    }

    return {
      success: true,
      data: extractList<Province>(res.data),
    }
  } catch (error: unknown) {
    return {
      success: false,
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch provinces",
    }
  }
}

export async function getDistricts(params: GetDistrictsParams = {}): Promise<{
  success: boolean
  data: District[]
  error?: string
}> {
  try {
    const res = await api.districts.getAll<PaginatedData<District> | District[]>({
      page: params.page ?? 1,
      limit: params.limit ?? 100,
      nation_id: params.nation_id,
      province_id: params.province_id,
      search: params.search,
    })

    if (!res.success) {
      return {
        success: false,
        data: [],
        error: res.message || "Failed to fetch districts",
      }
    }

    return {
      success: true,
      data: extractList<District>(res.data),
    }
  } catch (error: unknown) {
    return {
      success: false,
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch districts",
    }
  }
}

const fetchLocationsCached = cache(async () => {
  const [nationsRes, provincesRes, districtsRes] = await Promise.all([
    getNations(),
    getProvinces(),
    getDistricts(),
  ])

  return {
    success: nationsRes.success || provincesRes.success || districtsRes.success,
    data: {
      nations: nationsRes.data,
      provinces: provincesRes.data,
      districts: districtsRes.data,
    },
  }
})

export async function getLocations(): Promise<{
  success: boolean
  data: {
    nations: Nation[]
    provinces: Province[]
    districts: District[]
  }
}> {
  return fetchLocationsCached()
}
