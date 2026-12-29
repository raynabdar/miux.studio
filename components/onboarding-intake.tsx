"use client"

import { Footer, Navbar } from "@/components/site-shell"
import { ONBOARDING_SERVICES, intakeSchema, type IntakeInput } from "@/lib/schemas"
import Link from "next/link"
import { useMemo, useState } from "react"

const STEPS = [
  "Company & contacts",
  "Project scope & goals",
  "Timeline & budget",
  "Brand assets & access",
  "Communication",
  "Review & submit",
] as const

const empty: IntakeInput = {
  accessCode: "",
  company: "",
  contactName: "",
  email: "",
  phone: "",
  services: [],
  goals: "",
  audience: "",
  timeline: "",
  budget: "",
  hasBrandAssets: "Partly",
  assetNotes: "",
  website: "",
  communication: "Either",
  notes: "",
  honeypot: "",
}

export function OnboardingIntake({ accessCode }: { accessCode: string }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<IntakeInput>({ ...empty, accessCode })
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step])

  function update<K extends keyof IntakeInput>(key: K, value: IntakeInput[K]) {
    setData((current) => ({ ...current, [key]: value }))
  }

  function validateStep() {
    if (step === 0) {
      if (data.company.trim().length < 2) return "Please enter the company name."
      if (data.contactName.trim().length < 2) return "Please enter a contact name."
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return "Please enter a valid email address."
    }
    if (step === 1) {
      if (data.services.length === 0) return "Please select at least one service."
      if (data.goals.trim().length < 10) return "Please describe the project goals."
      if (data.audience.trim().length < 4) return "Please describe the audience."
    }
    if (step === 2) {
      if (data.timeline.trim().length < 2) return "Please share the timeline."
      if (data.budget.trim().length < 2) return "Please share the budget range."
    }
    return ""
  }

  async function submit() {
    const parsed = intakeSchema.safeParse(data)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check the brief.")
      return
    }
    setSubmitting(true)
    setError("")
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      })
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; fallback?: string; error?: string }
        | null
      if (response.ok && result?.ok) {
        setSubmitted(true)
        return
      }
      if (result?.fallback === "mailto") {
        const body = encodeURIComponent(
          [
            `Company: ${data.company}`,
            `Contact: ${data.contactName}`,
            `Email: ${data.email}`,
            `Goals: ${data.goals}`,
          ].join("\n"),
        )
        window.location.href = `mailto:hello@miux.studio?subject=${encodeURIComponent(`[MIUX STUDIO] Onboarding brief — ${data.company}`)}&body=${body}`
        setError("Email delivery is not configured yet. Your email client should open with the brief.")
        return
      }
      setError(result?.error || "We could not send the brief. Please try again or email hello@miux.studio.")
    } catch {
      setError("We could not send the brief. Please try again or email hello@miux.studio.")
    } finally {
      setSubmitting(false)
    }
  }

  const field =
    "mt-2 w-full rounded-xl border border-[#141414]/12 bg-white px-4 py-3 text-sm outline-none focus:border-[#141414]"

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#141414]">
      <Navbar />
      <main className="px-5 pb-28 pt-36 sm:pt-44">
        <div className="site-container max-w-3xl">
          {submitted ? (
            <div className="rounded-2xl border border-[#141414]/10 bg-white/85 p-8 text-center">
              <h1 className="text-3xl font-semibold tracking-tight">Brief received</h1>
              <p className="mt-3 text-sm text-[#5C5A55]">
                Thanks — the onboarding brief was sent. We will review it and follow up with the next step.
              </p>
              <Link href="/" className="mt-6 inline-flex rounded-full bg-[#141414] px-5 py-2.5 text-sm font-semibold text-[#F6F5F0]">
                Back to the studio
              </Link>
            </div>
          ) : (
            <>
              <p className="text-xs uppercase tracking-[0.3em] text-orange-600">Client intake</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Project onboarding</h1>
              <p className="mt-3 text-sm text-[#5C5A55]">
                Step {step + 1} of {STEPS.length}: {STEPS[step]}
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#141414]/10">
                <div className="h-full bg-orange-500 transition-[width] duration-300" style={{ width: `${progress}%` }} />
              </div>

              <form
                className="mt-8 space-y-5 rounded-2xl border border-[#141414]/10 bg-white/85 p-5 sm:p-8"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (step < STEPS.length - 1) {
                    const message = validateStep()
                    if (message) {
                      setError(message)
                      return
                    }
                    setError("")
                    setStep((current) => current + 1)
                    return
                  }
                  void submit()
                }}
              >
                <input
                  value={data.honeypot}
                  onChange={(event) => update("honeypot", event.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                {step === 0 ? (
                  <>
                    <label className="block text-sm font-medium">Company<input className={field} value={data.company} onChange={(e) => update("company", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Contact name<input className={field} value={data.contactName} onChange={(e) => update("contactName", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Email<input className={field} type="email" value={data.email} onChange={(e) => update("email", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Phone (optional)<input className={field} value={data.phone} onChange={(e) => update("phone", e.target.value)} /></label>
                  </>
                ) : null}

                {step === 1 ? (
                  <>
                    <fieldset>
                      <legend className="text-sm font-medium">Services needed</legend>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {ONBOARDING_SERVICES.map((service) => {
                          const selected = data.services.includes(service)
                          return (
                            <button
                              key={service}
                              type="button"
                              onClick={() =>
                                update(
                                  "services",
                                  selected
                                    ? data.services.filter((item) => item !== service)
                                    : [...data.services, service],
                                )
                              }
                              className={`rounded-xl border px-3 py-2 text-left text-sm ${selected ? "border-[#141414] bg-[#141414]/5" : "border-[#141414]/12"}`}
                            >
                              {service}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>
                    <label className="block text-sm font-medium">Goals<textarea className={field} rows={4} value={data.goals} onChange={(e) => update("goals", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Audience<textarea className={field} rows={3} value={data.audience} onChange={(e) => update("audience", e.target.value)} /></label>
                  </>
                ) : null}

                {step === 2 ? (
                  <>
                    <label className="block text-sm font-medium">Timeline<input className={field} value={data.timeline} onChange={(e) => update("timeline", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Budget range<input className={field} value={data.budget} onChange={(e) => update("budget", e.target.value)} /></label>
                  </>
                ) : null}

                {step === 3 ? (
                  <>
                    <label className="block text-sm font-medium">
                      Do you already have brand assets?
                      <select className={field} value={data.hasBrandAssets} onChange={(e) => update("hasBrandAssets", e.target.value as IntakeInput["hasBrandAssets"])}>
                        <option>Yes</option>
                        <option>Partly</option>
                        <option>No</option>
                      </select>
                    </label>
                    {data.hasBrandAssets !== "No" ? (
                      <label className="block text-sm font-medium">Where can we access them?<textarea className={field} rows={3} value={data.assetNotes} onChange={(e) => update("assetNotes", e.target.value)} /></label>
                    ) : null}
                    <label className="block text-sm font-medium">Current website (optional)<input className={field} value={data.website} onChange={(e) => update("website", e.target.value)} /></label>
                  </>
                ) : null}

                {step === 4 ? (
                  <>
                    <label className="block text-sm font-medium">
                      Preferred next step
                      <select className={field} value={data.communication} onChange={(e) => update("communication", e.target.value as IntakeInput["communication"])}>
                        <option>A call</option>
                        <option>A written proposal</option>
                        <option>Either</option>
                      </select>
                    </label>
                    <label className="block text-sm font-medium">Anything else?<textarea className={field} rows={4} value={data.notes} onChange={(e) => update("notes", e.target.value)} /></label>
                  </>
                ) : null}

                {step === 5 ? (
                  <dl className="space-y-3 text-sm">
                    <div><dt className="text-[#78756E]">Company</dt><dd>{data.company}</dd></div>
                    <div><dt className="text-[#78756E]">Contact</dt><dd>{data.contactName} · {data.email}</dd></div>
                    <div><dt className="text-[#78756E]">Services</dt><dd>{data.services.join(", ")}</dd></div>
                    <div><dt className="text-[#78756E]">Goals</dt><dd>{data.goals}</dd></div>
                    <div><dt className="text-[#78756E]">Timeline and budget</dt><dd>{data.timeline} · {data.budget}</dd></div>
                    <div><dt className="text-[#78756E]">Next step</dt><dd>{data.communication}</dd></div>
                  </dl>
                ) : null}

                {error ? <p role="alert" className="text-sm text-orange-700">{error}</p> : null}

                <div className="flex flex-wrap gap-3 pt-2">
                  {step > 0 ? (
                    <button type="button" onClick={() => setStep((current) => current - 1)} className="rounded-full border border-[#141414]/15 px-5 py-2.5 text-sm font-semibold">
                      Back
                    </button>
                  ) : null}
                  <button type="submit" disabled={submitting} className="rounded-full bg-[#141414] px-5 py-2.5 text-sm font-semibold text-[#F6F5F0] disabled:opacity-60">
                    {step === STEPS.length - 1 ? (submitting ? "Sending…" : "Submit brief") : "Continue"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
