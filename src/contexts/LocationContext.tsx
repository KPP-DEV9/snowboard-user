"use client"

import { createContext, useContext, ReactNode } from "react"
import type { LocationData } from "@/constants/location"

const EMPTY_LOCATIONS: LocationData = {
  nations: [],
  provinces: [],
  districts: [],
}

const LocationContext = createContext<LocationData>(EMPTY_LOCATIONS)

interface LocationProviderProps {
  children: ReactNode
  initialLocations: LocationData
}

export function LocationProvider({ children, initialLocations }: LocationProviderProps) {
  return (
    <LocationContext.Provider value={initialLocations}>{children}</LocationContext.Provider>
  )
}

export function useLocations(): LocationData {
  return useContext(LocationContext)
}
