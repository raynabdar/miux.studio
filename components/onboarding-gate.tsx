"use client"

import { Navbar, Footer } from "@/components/site-shell"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export function OnboardingGate() {
  const router = useRouter()
  const [code, setCode] = useState("")

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#141414]">
      <Navbar />
      <main className="px-5 pb-28 pt-36 sm:pt-44">
        <div className="site-container max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-orange-600">Confirmed clients</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
            Onboarding is by private link.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#5C5A55]">
            We send the intake form after a discovery call and a signed proposal.
            If you are starting a project, use the public enquiry form instead.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center rounded-full bg-[#141414] px-5 py-2.5 text-sm font-semibold text-[#F6F5F0] transition-colors hover:bg-[#262626]"
            >
              Start a project
            </Link>
            <Link
              href="/meeting"
              className="inline-flex items-center rounded-full border border-[#141414]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#141414] transition-colors hover:border-orange-500/50"
            >
              Book a discovery call
            </Link>
          </div>
          <form
            className="mt-10 rounded-2xl border border-[#141414]/10 bg-white/85 p-5"
            onSubmit={(event) => {
              event.preventDefault()
              const next = code.trim()
              if (!next) return
              router.push(`/onboarding?code=${encodeURIComponent(next)}`)
            }}
          >
            <label htmlFor="onboarding-code" className="text-sm font-medium text-[#141414]">
              Have an access code?
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                id="onboarding-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                className="w-full rounded-xl border border-[#141414]/12 bg-white px-4 py-3 text-sm outline-none focus:border-[#141414]"
                autoComplete="off"
              />
              <button
                type="submit"
                className="rounded-full bg-[#141414] px-5 py-3 text-sm font-semibold text-[#F6F5F0] transition-colors hover:bg-[#262626]"
              >
                Continue
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  )
}
