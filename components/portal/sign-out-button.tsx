'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { localSignOutAction } from '@/app/(portal)/auth-actions'
import { LogoutIcon } from '@/components/ui/logout'

export default function SignOutButton() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleSignOut() {
    setBusy(true)
    try {
      await localSignOutAction()
    } finally {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleSignOut}
      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#141414]/15 bg-white px-4 py-2 text-xs font-semibold text-[#141414] transition-all hover:border-orange-500/50 disabled:opacity-60"
    >
      <LogoutIcon size={14} className="inline-flex items-center justify-center" aria-hidden="true" />
      <span>{busy ? 'Signing out…' : 'Sign out'}</span>
    </button>
  )
}
