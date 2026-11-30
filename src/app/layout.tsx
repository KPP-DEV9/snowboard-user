import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "@/styles/globals.css"
import { MqttProvider } from "@/contexts/MqttContext"
import { getUser } from "./actions/auth"
import ContactAdminButton from "@/components/ContactAdminButton"
import TopRightAuth from "@/components/TopRightAuth"
import MqttAlert from "@/components/MqttAlert"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "SNOWVIBES TOURS",
  description: "จองทริปสโนว์บอร์ดและสกี",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getUser()

  return (
    <html lang="en" className={inter.variable}>
      <body>
        <main className="w-full mx-auto min-h-screen relative bg-background shadow-2xl overflow-x-hidden flex flex-col">
          <MqttProvider userId={user?.id}>
            <div className="flex-1">{children}</div>
            <MqttAlert />
            <TopRightAuth initialUser={user} />
            <ContactAdminButton initialUser={user} />
          </MqttProvider>
        </main>
      </body>
    </html>
  )
}
