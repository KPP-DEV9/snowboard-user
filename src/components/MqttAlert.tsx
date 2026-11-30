"use client"

import { useEffect, useState } from "react"
import { useMqttContext } from "@/contexts/MqttContext"
import { usePathname, useRouter } from "next/navigation"
import { getEnrollmentById, getEnrollmentByUserID } from "@/app/actions/enrollment"
import { Toast, ToastType } from "@/components/Ui/Toast/Toast"

export default function MqttAlert() {
  const mqtt = useMqttContext()
  const router = useRouter()
  const pathname = usePathname()
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)

  useEffect(() => {
    const unsubscribe = mqtt.onMessage(async (data) => {
      try {
        if (data?.topic === "PAYMENT") {
          const message =
            typeof data?.detail === "string" && data.detail.trim()
              ? data.detail
              : typeof data?.message === "string" && data.message.trim()
                ? data.message
                : "ได้รับการอัปเดตการชำระเงินเรียบร้อยแล้ว"

          setToast({
            message,
            type: "success",
          })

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

  if (!toast) return null

  return <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
}
