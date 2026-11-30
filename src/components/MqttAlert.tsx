"use client"

import { useEffect } from "react"
import { useMqttContext } from "@/contexts/MqttContext"
import { usePathname, useRouter } from "next/navigation"
import { getEnrollmentById, getEnrollmentByUserID } from "@/app/actions/enrollment"

export default function MqttAlert() {
  const mqtt = useMqttContext()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const unsubscribe = mqtt.onMessage(async (data) => {
      try {
        if (data?.topic === "PAYMENT") {
          if (pathname === "/mytrip") {
            await getEnrollmentByUserID(1, 50)
          } else if (pathname.startsWith("/mytrip/")) {
            const id = pathname.split("/")[2]
            if (id) {
              await getEnrollmentById(id)
            }
          }
        }
      } catch (err) {
        console.error("Error fetching enrollment on MQTT alert:", err)
      }
      router.refresh()
    })

    return () => {
      unsubscribe()
    }
  }, [mqtt, router, pathname])

  return null
}
