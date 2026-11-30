'use client'

import { useState } from 'react'
import Link from 'next/link'
import { localSignUpAction } from '@/app/(portal)/auth-actions'

const fieldClass =
  'h-14 w-full rounded-[12px] border border-[#141414]/20 bg-white px-5 text-base text-[#141414] outline-none transition-colors placeholder:text-[#8A857C]/80 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/15'
const labelClass = 'mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A857C]'
const submitClass =
  'inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#141414] px-6 text-base font-medium text-[#F6F5F0] transition-colors hover:bg-[#141414]/90 active:scale-[0.99] disabled:opacity-60'

export default function SignUpForm({ email = '' }: { email?: string }) {
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setBusy(true)
    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get('fullName') ?? '').trim()
    const nextEmail = String(formData.get('email') || email || '')
      .trim()
      .toLowerCase()
    const password = String(formData.get('password') ?? '')

    try {
      const result = await localSignUpAction({
        email: nextEmail,
        password,
        fullName: fullName || undefined,
      })

      if (!result.ok) {
        setMessage(result.message)
        return
      }

      window.location.href = result.redirectTo
    } catch {
      setMessage('Something went wrong while creating the account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleCreate} className="space-y-4">
      <div>
        <label htmlFor="signup-name" className={labelClass}>
          Name (optional)
        </label>
        <input
          id="signup-name"
          name="fullName"
          type="text"
          autoComplete="name"
          className={fieldClass}
          placeholder="Your name"
        />
      </div>
      <div>
        <label htmlFor="signup-email" className={labelClass}>
          Email address
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          required
          defaultValue={email}
          autoComplete="email"
          className={fieldClass}
          placeholder="you@company.com"
        />
      </div>
      <div>
        <label htmlFor="signup-password" className={labelClass}>
          Password
        </label>
        <input
          id="signup-password"
          name="password"
          type="password"
          required
          autoComplete="new-password"
          className={fieldClass}
          placeholder="Enter any password"
        />
      </div>

      {message && (
        <p role="alert" className="text-xs text-red-600">
          {message}
        </p>
      )}

      <button type="submit" disabled={busy} className={submitClass}>
        {busy ? 'Creating account…' : 'Create account'}
      </button>

      <p className="text-center text-[13px] text-[#5C5A55]">
        Already have an account?{' '}
        <Link href="/sign-in" className="font-medium text-[#141414] underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  )
}
