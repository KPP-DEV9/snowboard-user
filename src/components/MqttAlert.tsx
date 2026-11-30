"use client"

import { useEffect, useState } from "react"
import { useMqttContext } from "@/contexts/MqttContext"
import { usePathname, useRouter } from "next/navigation"
import { Toast, ToastType } from "@/components/Ui/Toast/Toast"

export default function MqttAlert() {
  const { isConnected, onMessage } = useMqttContext()
  const router = useRouter()
  const pathname = usePathname()
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)

  useEffect(() => {
    const unsubscribe = onMessage((data) => {
      const eventType = (data.event || data.topic).toUpperCase()
      if (eventType === "PAYMENT") {
        const message =
          typeof data.detail === "string" && data.detail.trim()
            ? data.detail
            : typeof data.message === "string" && data.message.trim()
              ? data.message
              : "ได้รับการอัปเดตการชำระเงินเรียบร้อยแล้ว"
        const paymentStatus = data.status?.toUpperCase()

        setToast({
          message,
          type: paymentStatus === "REJECTED" || paymentStatus === "FAILED" ? "error" : "success",
        })
      }

      router.refresh()
    })

    return () => {
      unsubscribe()
    }
  }, [onMessage, router])

  useEffect(() => {
    if (isConnected && (pathname === "/mytrip" || pathname.startsWith("/mytrip/"))) {
      router.refresh()
    }
  }, [isConnected, pathname, router])

  if (!toast) return null

  return <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
}
