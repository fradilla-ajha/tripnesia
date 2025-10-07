import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import UserMenu from "@/components/user-menu"

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.app",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const supabase = getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile: {
    full_name?: string | null
    is_admin?: boolean | null
    avatar_url?: string | null
  } | null = null

  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, is_admin, avatar_url")
      .eq("id", user.id)
      .maybeSingle()
    profile = data
  }

  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body className="font-sans">
        <Suspense fallback={<div>Loading...</div>}>
          <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              {/* Brand */}
              <a href="/" className="text-lg font-semibold tracking-tight">
                Tripnesia
              </a>

              {/* Center Nav */}
              <nav className="hidden md:flex items-center gap-4 text-sm">
                <a href="/destinations" className="text-muted-foreground hover:text-foreground">
                  Destinations
                </a>
                <a href="/search" className="text-muted-foreground hover:text-foreground">
                  Search
                </a>
              </nav>

              {/* User Menu */}
              <div className="flex items-center gap-3">
                <UserMenu user={user ?? undefined} profile={profile ?? undefined} />
              </div>
            </div>
          </header>

          {children}
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
