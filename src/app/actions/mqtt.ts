"use server"

import { cookies } from "next/headers"

export interface MqttCredentials {
  username: string
  password: string
}

/**
 * Credentials for the MQTT broker: username "user:<id>" and the session JWT
 * as password. The broker checks the token and lets this client read only its
 * own topics. The id comes from the token itself so it always matches it.
 */
export async function getMqttCredentials(): Promise<MqttCredentials | null> {
  const token = (await cookies()).get("token")?.value
  if (!token) return null

  const id = readUserId(token)
  if (!id) return null

  return { username: `user:${id}`, password: token }
}

function readUserId(token: string): string | null {
  const payload = token.split(".")[1]
  if (!payload) return null
  try {
    const claims: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    if (typeof claims === "object" && claims !== null && "user_id" in claims) {
      const id = (claims as { user_id: unknown }).user_id
      return typeof id === "string" && id !== "" ? id : null
    }
  } catch {
    // not a JWT
  }
  return null
}
