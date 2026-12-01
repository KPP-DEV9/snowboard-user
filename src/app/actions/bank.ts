"use server"

import { api } from "@/lib/api"

export interface BankAccount {
  id: string
  bankName: string
  accountName: string
  accountNumber: string
  branch?: string
  qrImage?: string
  isActive: boolean
}

function getStringField(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = record[key]
    if (typeof val === "string" && val.trim() !== "") {
      return val.trim()
    }
  }
  return ""
}

function getImageUrlField(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = record[key]
    if (typeof val === "string" && val.trim() !== "") {
      return val.trim()
    }
    if (Array.isArray(val)) {
      const first = val.find((item): item is string => typeof item === "string" && item.trim() !== "")
      if (first) return first.trim()
    }
    if (val && typeof val === "object") {
      const url = (val as Record<string, unknown>).url
      if (typeof url === "string" && url.trim() !== "") {
        return url.trim()
      }
    }
  }
  return ""
}

const BANK_FIELD_KEYS = [
  "bank_name",
  "bankName",
  "account_number",
  "accountNumber",
  "bank_number",
  "account_no",
  "qr_image",
  "qrImage",
  "qr_image_url",
  "qr_code_url",
  "qr_code",
  "qrCode",
  "qr_url",
  "qr",
]

function extractRawBankList(response: unknown): Record<string, unknown>[] {
  if (!response || typeof response !== "object") return []
  const obj = response as Record<string, unknown>

  const candidates: unknown[] = [
    obj.data,
    obj.banks,
    obj.bank,
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>).data
      : undefined,
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>).banks
      : undefined,
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>).bank
      : undefined,
    obj,
  ]

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate.filter(
        (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
      )
    }
  }

  for (const candidate of candidates) {
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      const record = candidate as Record<string, unknown>
      if (BANK_FIELD_KEYS.some((key) => key in record)) {
        return [record]
      }
    }
  }

  return []
}

function normalizeBankAccount(raw: Record<string, unknown>, index: number): BankAccount | null {
  if (raw.is_active === false || raw.isActive === false) {
    return null
  }

  const bankName = getStringField(raw, ["bank_name", "bankName", "bank", "name", "title"])
  const accountName = getStringField(raw, [
    "account_name",
    "accountName",
    "holder_name",
    "holderName",
    "owner_name",
    "ownerName",
  ])
  const accountNumber = getStringField(raw, [
    "account_number",
    "accountNumber",
    "bank_number",
    "bankNumber",
    "account_no",
    "accountNo",
    "number",
  ])
  const branch = getStringField(raw, ["branch", "bank_branch", "bankBranch"])
  const qrImage = getImageUrlField(raw, [
    "qr_image",
    "qrImage",
    "qr_image_url",
    "qrImageUrl",
    "qr_code_url",
    "qrCodeUrl",
    "qr_url",
    "qrUrl",
    "qr_code",
    "qrCode",
    "image_url",
    "imageUrl",
    "image",
    "qr",
  ])

  if (!accountNumber && !qrImage && !bankName) {
    return null
  }

  const idValue = raw.id
  const id =
    typeof idValue === "string" && idValue.trim() !== ""
      ? idValue
      : typeof idValue === "number"
        ? String(idValue)
        : `bank-${index}`

  return {
    id,
    bankName,
    accountName,
    accountNumber,
    branch: branch || undefined,
    qrImage: qrImage || undefined,
    isActive: true,
  }
}

export async function getBanks(): Promise<{
  success: boolean
  data: BankAccount[]
  error?: string
}> {
  try {
    const res = await api.bank.getAll<unknown>()

    if (!res.success) {
      return {
        success: false,
        data: [],
        error: res.message || "Failed to fetch bank accounts",
      }
    }

    const rawList = extractRawBankList(res)
    const banks = rawList
      .map((item, idx) => normalizeBankAccount(item, idx))
      .filter((item): item is BankAccount => item !== null)

    return {
      success: true,
      data: banks,
    }
  } catch (error: unknown) {
    return {
      success: false,
      data: [],
      error: error instanceof Error ? error.message : "Failed to fetch bank accounts",
    }
  }
}
