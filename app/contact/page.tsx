'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheckIcon } from '@/components/ui/circle-check'
import { BadgeAlertIcon } from '@/components/ui/badge-alert'
import { ArrowUpRightIcon } from '@/components/ui/arrow-up-right'
import { LoaderCircleIcon } from '@/components/ui/loader-circle'
import { PhoneIcon } from '@/components/ui/phone'
import { Navbar, Footer } from '@/components/site-shell'
import { MagneticButton } from '@/components/magnetic-button'
import { SITE } from '@/lib/data'
import { useCms } from '@/components/cms/cms-provider'
import { buildContactMailto } from '@/lib/contact-mailto'
import { BUDGET_RANGES, PROJECT_TYPES, contactSchema, type ContactInput } from '@/lib/schemas'
import { STUDIO_MAP_DOTS, WorldMap } from '@/components/ui/world-map'

type ContactFormValues = ContactInput

export default function ContactPage() {
  const { site: contact } = useCms()
  const [serverStatus, setServerStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      company: '',
      projectType: 'Brand Design and Identity',
      budget: '',
      message: '',
      website: '',
    },
  })

  const openMailtoFallback = (data: ContactFormValues) => {
    window.open(buildContactMailto(data, contact.email), '_self')
    setServerStatus({
      type: 'success',
      message: `Your email client has been opened with your inquiry for ${contact.email}. We reply within one business day.`,
    })
  }

  const onSubmit = async (data: ContactFormValues) => {
    setServerStatus({ type: null, message: '' })

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; fallback?: string; error?: string }
        | null

      if (response.ok && result?.ok) {
        reset()
        setServerStatus({
          type: 'success',
          message: 'Thanks — your enquiry is in. We reply within one business day.',
        })
        return
      }

      if (result?.fallback === 'mailto') {
        openMailtoFallback(data)
        return
      }

      setServerStatus({
        type: 'error',
        message:
          result?.error ||
          `We could not send your enquiry. Please try again or email ${contact.email}.`,
      })
    } catch {
      setServerStatus({
        type: 'error',
        message: `We could not confirm your enquiry was sent. Please try again or email ${contact.email}.`,
      })
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#141414]">
      <Navbar />

      <main className="relative px-5 pb-28 pt-36 sm:pt-44 overflow-hidden">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-16 lg:grid-cols-[1.3fr_0.7fr]">
            {/* Form Column */}
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#78756E]">
                Initiate Conversation
              </p>
              <h1 className="mt-4 text-5xl font-semibold tracking-[-0.07em] sm:text-7xl">
                Contact
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C5A55] sm:text-lg">
                Tell us what you are looking to build, reposition, or accelerate.
              </p>

              {/* Status Banner */}
              {serverStatus.message && (
                <div
                  role="status"
                  className={`mt-8 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                    serverStatus.type === 'success'
                      ? 'border-[#141414]/25 bg-white text-[#141414]'
                      : 'border-orange-600/25 bg-orange-50 text-[#141414]'
                  }`}
                >
                  {serverStatus.type === 'success' ? (
                    <CircleCheckIcon size={20} className="inline-flex shrink-0 items-center justify-center text-[#141414]" />
                  ) : (
                    <BadgeAlertIcon size={20} className="inline-flex shrink-0 items-center justify-center text-orange-600" />
                  )}
                  <p className="leading-relaxed">{serverStatus.message}</p>
                </div>
              )}

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-10"
              >
              <fieldset disabled={isSubmitting} className="grid min-w-0 gap-6 border-0 p-0 sm:grid-cols-2">
                {/* Honeypot field for spam prevention */}
                <input
                  {...register('website')}
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                {/* Full name (Floating Label) */}
                <div className="relative">
                  <div className="relative rounded-xl border border-[#141414]/[0.12] bg-white/80 transition-colors focus-within:border-[#141414]/45 focus-within:bg-white">
                    <input
                      id="name"
                      {...register('name')}
                      type="text"
                      placeholder=" "
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      className="peer w-full rounded-xl bg-transparent px-4 pb-2.5 pt-6 text-sm text-[#141414] outline-none"
                    />
                    <label
                      htmlFor="name"
                      className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium tracking-wide uppercase text-[#78756E] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:normal-case peer-placeholder-shown:text-[#78756E] peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-[#141414]"
                    >
                      Full name
                    </label>
                    {/* Animated bottom focus border */}
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-[#141414] transition-transform duration-300 peer-focus:scale-x-100" />
                  </div>
                  {errors.name && (
                    <p id="name-error" className="mt-1.5 text-xs text-orange-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email (Floating Label) */}
                <div className="relative">
                  <div className="relative rounded-xl border border-[#141414]/[0.12] bg-white/80 transition-colors focus-within:border-[#141414]/45 focus-within:bg-white">
                    <input
                      id="email"
                      {...register('email')}
                      type="email"
                      placeholder=" "
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className="peer w-full rounded-xl bg-transparent px-4 pb-2.5 pt-6 text-sm text-[#141414] outline-none"
                    />
                    <label
                      htmlFor="email"
                      className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium tracking-wide uppercase text-[#78756E] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:normal-case peer-placeholder-shown:text-[#78756E] peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-[#141414]"
                    >
                      Email
                    </label>
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-[#141414] transition-transform duration-300 peer-focus:scale-x-100" />
                  </div>
                  {errors.email && (
                    <p id="email-error" className="mt-1.5 text-xs text-orange-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Company (optional) */}
                <div className="relative sm:col-span-2">
                  <div className="relative rounded-xl border border-[#141414]/[0.12] bg-white/80 transition-colors focus-within:border-[#141414]/45 focus-within:bg-white">
                    <input
                      id="company"
                      {...register('company')}
                      type="text"
                      placeholder=" "
                      className="peer w-full rounded-xl bg-transparent px-4 pb-2.5 pt-6 text-sm text-[#141414] outline-none"
                    />
                    <label
                      htmlFor="company"
                      className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium tracking-wide uppercase text-[#78756E] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:normal-case peer-placeholder-shown:text-[#78756E] peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-[#141414]"
                    >
                      Company (optional)
                    </label>
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-[#141414] transition-transform duration-300 peer-focus:scale-x-100" />
                  </div>
                </div>

                {/* Project type (select) */}
                <div className="relative">
                  <div className="relative rounded-xl border border-[#141414]/[0.12] bg-white/80 transition-colors focus-within:border-[#141414]/45 focus-within:bg-white">
                    <label
                      htmlFor="projectType"
                      className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium tracking-wide uppercase text-[#78756E]"
                    >
                      Project type
                    </label>
                    <select
                      id="projectType"
                      {...register('projectType')}
                      className="peer w-full rounded-xl bg-transparent px-4 pb-2.5 pt-6 text-sm text-[#141414] outline-none [&>option]:bg-white [&>option]:text-[#141414] cursor-pointer"
                    >
                      {PROJECT_TYPES.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-[#141414] transition-transform duration-300 peer-focus:scale-x-100" />
                  </div>
                  {errors.projectType && (
                    <p className="mt-1.5 text-xs text-orange-600">
                      {errors.projectType.message}
                    </p>
                  )}
                </div>

                {/* Budget range (select) */}
                <div className="relative">
                  <div className="relative rounded-xl border border-[#141414]/[0.12] bg-white/80 transition-colors focus-within:border-[#141414]/45 focus-within:bg-white">
                    <label
                      htmlFor="budget"
                      className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium tracking-wide uppercase text-[#78756E]"
                    >
                      Budget range
                    </label>
                    <select
                      id="budget"
                      {...register('budget')}
                      className="peer w-full rounded-xl bg-transparent px-4 pb-2.5 pt-6 text-sm text-[#141414] outline-none [&>option]:bg-white [&>option]:text-[#141414] cursor-pointer"
                    >
                      <option value="">Select a range</option>
                      {BUDGET_RANGES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-[#141414] transition-transform duration-300 peer-focus:scale-x-100" />
                  </div>
                  {errors.budget && (
                    <p className="mt-1.5 text-xs text-orange-600">
                      {errors.budget.message}
                    </p>
                  )}
                </div>

                {/* Message (Floating Label) */}
                <div className="relative sm:col-span-2">
                  <div className="relative rounded-xl border border-[#141414]/[0.12] bg-white/80 transition-colors focus-within:border-[#141414]/45 focus-within:bg-white">
                    <textarea
                      id="message"
                      {...register('message')}
                      rows={5}
                      placeholder=" "
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'message-error' : undefined}
                      className="peer w-full resize-none rounded-xl bg-transparent px-4 pb-3 pt-6 text-sm text-[#141414] outline-none"
                    />
                    <label
                      htmlFor="message"
                      className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium tracking-wide uppercase text-[#78756E] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:normal-case peer-placeholder-shown:text-[#78756E] peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-[#141414]"
                    >
                      Message
                    </label>
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 bg-[#141414] transition-transform duration-300 peer-focus:scale-x-100" />
                  </div>
                  {errors.message && (
                    <p id="message-error" className="mt-1.5 text-xs text-orange-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="sm:col-span-2 mt-2">
                  <MagneticButton
                    type="submit"
                    disabled={isSubmitting}
                    variant="primary"
                    className="px-8 py-3.5 text-sm"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircleIcon size={16} className="inline-flex items-center justify-center animate-spin" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <span>Send enquiry</span>
                        <ArrowUpRightIcon size={16} className="inline-flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </>
                    )}
                  </MagneticButton>
                </div>
              </fieldset>
              </form>
            </div>

            {/* Info Block Column */}
            <aside className="relative overflow-hidden self-start rounded-2xl border border-[#141414]/[0.10] bg-white/85 shadow-sm backdrop-blur-md p-6 sm:p-8 lg:mt-24">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
              />
              <h2 className="text-xs uppercase tracking-[0.25em] text-[#78756E]">
                Direct Contact
              </h2>

              <div className="mt-6 space-y-6 text-sm">
                <div>
                  <p className="text-xs text-[#78756E]">Email</p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="animated-link mt-1 text-base font-medium text-[#141414]"
                  >
                    {contact.email}
                  </a>
                </div>

                {contact.phone && (
                  <div>
                    <p className="text-xs text-[#78756E]">Phone</p>
                    <a
                      href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                      className="animated-link mt-1 text-base font-medium text-[#141414]"
                    >
                      {contact.phone}
                    </a>
                  </div>
                )}

                {SITE.whatsapp && (
                  <div>
                    <p className="text-xs text-[#78756E]">WhatsApp</p>
                    <a
                      href={`https://wa.me/${SITE.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="animated-link mt-1 text-base font-medium text-[#141414]"
                    >
                      Message us
                    </a>
                  </div>
                )}

                <div>
                  <p className="text-xs text-[#78756E]">Response Time</p>
                  <p className="mt-1 text-[#2E2D2A]">
                    {contact.responseTime || 'We reply within one business day.'}
                  </p>
                </div>

                <div className="pt-2">
                  <p className="text-xs text-[#78756E]">Regional Scope</p>
                  <p className="mt-1 font-medium text-[#141414]">
                    {contact.regionalScope || SITE.scopeLabel}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C5A55]">
                    Working with select brands across Dubai, Abu Dhabi, Singapore, Hong Kong, and across the Asian continent.
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {/* Global Studio Coverage Map */}
          <section
            aria-label="Global client network"
            className="mt-16 overflow-hidden rounded-2xl border border-[#141414]/[0.10] bg-white p-6 shadow-sm sm:mt-20 sm:p-8"
          >
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-orange-600">
                  Global Presence
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.04em] text-[#141414] sm:text-3xl">
                  Remote-first across APAC, UAE &amp; worldwide
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#5C5A55] sm:text-right sm:text-sm">
                Headquartered in Dhaka with live overlap across Dubai, Singapore, London, New York, and Sydney.
              </p>
            </div>
            <WorldMap
              dots={STUDIO_MAP_DOTS}
              lineColor="#f97316"
              dotColor="#14141430"
              backgroundColor="#ffffff"
              className="border border-[#141414]/[0.06]"
            />
          </section>

          {/* Bottom direct-contact button (Mobile & Desktop Friendly) */}
          {(SITE.phoneTel || SITE.whatsapp) && (
            <div className="mt-16 sm:mt-20 pt-6 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#78756E] mb-4">
                Prefer to speak directly?
              </p>
              <a
                href={
                  SITE.phoneTel ? `tel:${SITE.phoneTel}` : `https://wa.me/${SITE.whatsapp}`
                }
                aria-label={
                  SITE.phoneTel ? `Call ${SITE.phone}` : 'Message MIUX STUDIO on WhatsApp'
                }
                className="group inline-flex min-h-[44px] items-center justify-center gap-3 rounded-full border border-[#141414]/[0.16] bg-white/80 px-8 py-3.5 text-sm font-semibold text-[#141414] backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:border-orange-500/50 hover:bg-orange-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 active:scale-[0.98]"
              >
                <PhoneIcon size={16} className="inline-flex items-center justify-center transition-transform group-hover:rotate-12" />
                <span>{SITE.phoneTel ? 'Tap to Call' : 'Message on WhatsApp'}</span>
              </a>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
