"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import mqtt, { type MqttClient } from "mqtt"
import { getMqttCredentials, type MqttCredentials } from "@/app/actions/mqtt"

export interface MqttMessage {
  topic: string
  event?: string
  mqttTopic?: string
  detail?: string
  status?: string
  userId?: string
  [key: string]: unknown
}

export type MqttMessageHandler = (data: MqttMessage, topic: string) => void

export interface UseMqttReturn {
  client: MqttClient | null
  isConnected: boolean
  subscribe: (topic: string) => void
  unsubscribe: (topic: string) => void
  onMessage: (handler: MqttMessageHandler) => () => void
}

export const useMqtt = (userId: string | undefined): UseMqttReturn => {
  const [client, setClient] = useState<MqttClient | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const clientRef = useRef<MqttClient | null>(null)
  const listenersRef = useRef<Set<MqttMessageHandler>>(new Set())

  useEffect(() => {
    if (!userId) return

    const rawMqtt = process.env.NEXT_PUBLIC_MQTT_URL || "ws://localhost:3001"

    let brokerUrl = rawMqtt
    if (brokerUrl.startsWith("http://")) {
      brokerUrl = brokerUrl.replace(/^http:\/\//i, "ws://")
    } else if (brokerUrl.startsWith("https://")) {
      brokerUrl = brokerUrl.replace(/^https:\/\//i, "wss://")
    }

    const clientId = `user_${userId}_${Math.random().toString(16).substring(2, 10)}`
    const defaultTopic = `users/${userId}/#`

    let cancelled = false
    let active: MqttClient | null = null

    const start = (creds: MqttCredentials) => {
      const mqttClient = mqtt.connect(brokerUrl, {
        clientId,
        username: creds.username,
        password: creds.password,
        clean: true,
        reconnectPeriod: 3000,
        connectTimeout: 30 * 1000,
        keepalive: 30,
      })

      clientRef.current = mqttClient
      setClient(mqttClient)

      mqttClient.on("connect", () => {
        setIsConnected(true)
        mqttClient.subscribe(defaultTopic, (err) => {
          if (err) {
            console.error(`Failed to subscribe to ${defaultTopic}:`, err)
          } else {
            console.log(`Subscribed to topic: ${defaultTopic}`)
          }
        })
      })

      mqttClient.on("message", (topic, payload) => {
        const payloadString = payload.toString()
        // console.log(`MQTT message received on [${topic}]:`, payloadString)
        let parsedData: Record<string, unknown> = {}
        try {
          const parsed = JSON.parse(payloadString)
          if (typeof parsed === "object" && parsed !== null) {
            parsedData = parsed
          } else {
            parsedData = { detail: String(parsed) }
          }
        } catch {
          parsedData = { detail: payloadString }
        }

        const topicSegments = topic.split("/")
        const lastSegment = topicSegments[topicSegments.length - 1]
        const eventTopic =
          (typeof parsedData.topic === "string" && parsedData.topic) || lastSegment || topic

        const message: MqttMessage = {
          ...parsedData,
          topic: eventTopic,
          mqttTopic: topic,
          userId,
        }

        listenersRef.current.forEach((listener) => {
          try {
            listener(message, topic)
          } catch (err) {
            console.error("Error in MQTT message listener:", err)
          }
        })
      })

      mqttClient.on("reconnect", () => {
        console.log("MQTT reconnecting...")
      })

      mqttClient.on("offline", () => {
        setIsConnected(false)
      })

      mqttClient.on("close", () => {
        console.log("MQTT disconnected")
        setIsConnected(false)
      })

      mqttClient.on("error", (error) => {
        console.error("MQTT error:", error)
        // The broker refused our credentials (bad or expired token): stop
        // retrying until the page reloads with a fresh session.
        const code = (error as { code?: unknown }).code
        if (code === 4 || code === 5 || code === 134 || code === 135) {
          mqttClient.end(true)
        }
      })

      active = mqttClient
    }

    getMqttCredentials()
      .then((creds) => {
        if (cancelled) return
        if (!creds) {
          console.warn("MQTT: no session token, not connecting")
          return
        }
        start(creds)
      })
      .catch((err: unknown) => {
        console.error("MQTT: failed to load credentials:", err)
      })

    return () => {
      cancelled = true
      console.log("Cleaning up MQTT client...")
      active?.end(true)
      clientRef.current = null
      setClient(null)
      setIsConnected(false)
    }
  }, [userId])

  const subscribe = useCallback((topic: string) => {
    if (clientRef.current && clientRef.current.connected) {
      clientRef.current.subscribe(topic, (err) => {
        if (err) {
          console.error(`Failed to subscribe to ${topic}:`, err)
        } else {
          console.log(`Subscribed to ${topic}`)
        }
      })
    }
  }, [])

  const unsubscribe = useCallback((topic: string) => {
    if (clientRef.current && clientRef.current.connected) {
      clientRef.current.unsubscribe(topic, (err) => {
        if (err) {
          console.error(`Failed to unsubscribe from ${topic}:`, err)
        } else {
          console.log(`Unsubscribed from ${topic}`)
        }
      })
    }
  }, [])

  const onMessage = useCallback((handler: MqttMessageHandler) => {
    listenersRef.current.add(handler)
    return () => {
      listenersRef.current.delete(handler)
    }
  }, [])

  return { client, isConnected, subscribe, unsubscribe, onMessage }
}
