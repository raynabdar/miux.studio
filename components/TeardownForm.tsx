'use client'

import { ArrowUpRightIcon } from '@/components/ui/arrow-up-right'
import { LoaderCircleIcon } from '@/components/ui/loader-circle'
import { TEARDOWN_FOCUSES, normalizeWebsiteUrl, teardownSchema } from '@/lib/schemas'
import { useState } from 'react'

type Status = 'idle' | 'submitting' | 'success' | 'error'

export function TeardownForm() {
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [focus, setFocus] = useState<(typeof TEARDOWN_FOCUSES)[number]>('Clarity of the offer')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const raw = new FormData(form)
    const payload = {
      name: String(raw.get('name') ?? ''),
      email: String(raw.get('email') ?? ''),
      website: String(raw.get('website') ?? ''),
      focus,
      notes: String(raw.get('notes') ?? ''),
      company: String(raw.get('company') ?? ''),
    }

    const parsed = teardownSchema.safeParse(payload)
    if (!parsed.success) {
      const next: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!next[key]) next[key] = issue.message
      }
      setFieldErrors(next)
      setStatus('error')
      setMessage(parsed.error.issues[0]?.message || 'Please check the form.')
      return
    }

    setFieldErrors({})
    setStatus('submitting')
    setMessage('')

    try {
      const response = await fetch('/api/teardown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; fallback?: string; error?: string }
        | null

      if (response.ok && result?.ok) {
        setStatus('success')
        setMessage('Thanks — your teardown request was sent. We reply within two working days.')
        form.reset()
        setFocus('Clarity of the offer')
        return
      }

      if (result?.fallback === 'mailto') {
        const website = normalizeWebsiteUrl(payload.website)
        window.location.href = `mailto:hello@miux.studio?subject=${encodeURIComponent(`[MIUX STUDIO] Free Website Teardown Request — ${website}`)}&body=${encodeURIComponent(`Name: ${payload.name}\nEmail: ${payload.email}\nWebsite: ${website}\nFocus: ${focus}\nNotes: ${payload.notes}`)}`
        setStatus('success')
        setMessage('Email delivery is not configured yet. Your email client should open with the teardown request.')
        return
      }

      setStatus('error')
      setMessage(result?.error || 'We could not send the request. Please try again or email hello@miux.studio.')
    } catch {
      setStatus('error')
      setMessage('We could not send the request. Please try again or email hello@miux.studio.')
    }
  }

  const fieldClass =
    'mt-2 w-full rounded-xl border border-[#141414]/[0.14] bg-white px-4 py-3 text-sm text-[#141414] placeholder:text-[#78756E] transition-colors focus:border-orange-500/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500'

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <fieldset disabled={status === 'submitting'} className="space-y-5 border-0 p-0">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="teardown-name" className="text-xs font-medium uppercase tracking-[0.14em] text-[#5C5A55]">
              Your name
            </label>
            <input id="teardown-name" name="name" type="text" required autoComplete="name" maxLength={100} className={fieldClass} />
            {fieldErrors.name ? <p className="mt-1.5 text-xs text-orange-600">{fieldErrors.name}</p> : null}
          </div>
          <div>
            <label htmlFor="teardown-email" className="text-xs font-medium uppercase tracking-[0.14em] text-[#5C5A55]">
              Email
            </label>
            <input id="teardown-email" name="email" type="email" required autoComplete="email" maxLength={254} className={fieldClass} />
            {fieldErrors.email ? <p className="mt-1.5 text-xs text-orange-600">{fieldErrors.email}</p> : null}
          </div>
        </div>

        <div>
          <label htmlFor="teardown-website" className="text-xs font-medium uppercase tracking-[0.14em] text-[#5C5A55]">
            Website to review
          </label>
          <input id="teardown-website" name="website" type="text" inputMode="url" required placeholder="yourdomain.com" maxLength={300} className={fieldClass} />
          {fieldErrors.website ? <p className="mt-1.5 text-xs text-orange-600">{fieldErrors.website}</p> : null}
        </div>

        <div>
          <label htmlFor="teardown-focus" className="text-xs font-medium uppercase tracking-[0.14em] text-[#5C5A55]">
            What should we focus on?
          </label>
          <select
            id="teardown-focus"
            value={focus}
            onChange={(event) => setFocus(event.target.value as (typeof TEARDOWN_FOCUSES)[number])}
            className={fieldClass}
          >
            {TEARDOWN_FOCUSES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="teardown-notes" className="text-xs font-medium uppercase tracking-[0.14em] text-[#5C5A55]">
            {focus === 'Something else' ? 'Describe the focus' : 'Anything specific?'}{' '}
            <span className="normal-case tracking-normal">{focus === 'Something else' ? '' : '(optional)'}</span>
          </label>
          <textarea id="teardown-notes" name="notes" rows={4} maxLength={1000} className={fieldClass} />
          {fieldErrors.notes ? <p className="mt-1.5 text-xs text-orange-600">{fieldErrors.notes}</p> : null}
        </div>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="teardown-company">Company</label>
          <input id="teardown-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-7 py-3.5 text-sm font-semibold text-[#F6F5F0] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {status === 'submitting' ? (
            <>
              <LoaderCircleIcon size={16} className="inline-flex items-center justify-center animate-spin" aria-hidden="true" />
              Sending
            </>
          ) : (
            <>
              Request the teardown
              <ArrowUpRightIcon size={16} className="inline-flex items-center justify-center" aria-hidden="true" />
            </>
          )}
        </button>
      </fieldset>

      <p aria-live="polite" className={`text-sm ${status === 'error' ? 'text-orange-600' : 'text-[#5C5A55]'}`}>
        {message}
      </p>
    </form>
  )
}
