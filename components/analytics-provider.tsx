"use client"

import type React from "react"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    const trackPageView = async () => {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        console.log("[v0] Analytics disabled: Supabase credentials not configured")
        return
      }

      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        await supabase.from("analytics_events").insert({
          event_name: "page_view",
          user_id: user?.id,
          path: pathname,
          metadata: {
            search_params: searchParams.toString(),
          },
        })
      } catch (error: any) {
        if (error?.message?.includes("analytics_events")) {
          console.log("[v0] Analytics table not yet created. Run migration scripts to enable analytics.")
        }
      }
    }

    trackPageView()
  }, [pathname, searchParams])

  return <>{children}</>
}
