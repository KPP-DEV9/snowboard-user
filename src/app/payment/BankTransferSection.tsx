"use client"

import { useState } from "react"
import { Check, Copy, QrCode } from "lucide-react"
import type { BankAccount } from "@/app/actions/bank"

interface BankTransferSectionProps {
  banks: BankAccount[]
}

export default function BankTransferSection({ banks }: BankTransferSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (!banks || banks.length === 0) {
    return null
  }

  const handleCopy = async (bank: BankAccount) => {
    if (!bank.accountNumber) return
    try {
      await navigator.clipboard.writeText(bank.accountNumber.replace(/\s+/g, ""))
      setCopiedId(bank.id)
      setTimeout(() => {
        setCopiedId((prev) => (prev === bank.id ? null : prev))
      }, 2000)
    } catch (error) {
      console.error("Failed to copy account number:", error)
    }
  }

  return (
    <div className="my-2">
      <div className="space-y-3">
        {banks.map((bank) => {
          const isCopied = copiedId === bank.id
          return (
            <div
              key={bank.id}
              className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 space-y-3"
            >
              {(bank.bankName || bank.accountName || bank.accountNumber) && (
                <div className="space-y-1.5">
                  {bank.bankName && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-gray-500">ธนาคาร</span>
                      <span className="font-semibold text-gray-900 text-right">
                        {bank.bankName}
                        {bank.branch ? ` (${bank.branch})` : ""}
                      </span>
                    </div>
                  )}

                  {bank.accountName && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-gray-500">ชื่อบัญชี</span>
                      <span className="font-semibold text-gray-900 text-right">
                        {bank.accountName}
                      </span>
                    </div>
                  )}

                  {bank.accountNumber && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-gray-500">เลขที่บัญชี</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm tracking-wide tabular-nums">
                          {bank.accountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(bank)}
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check size={12} className="text-emerald-600" />
                              <span className="text-emerald-600">คัดลอกแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>คัดลอก</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {bank.qrImage && (
                <div className="pt-2 border-t border-dashed border-gray-200 flex flex-col items-center">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 mb-2">
                    <QrCode size={14} className="text-[#0066FF]" />
                    <span>สแกน QR Code เพื่อชำระเงิน</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={bank.qrImage}
                      alt={`QR Code ${bank.bankName || "ชำระเงิน"}`}
                      className="w-52 max-w-full h-auto object-contain rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
