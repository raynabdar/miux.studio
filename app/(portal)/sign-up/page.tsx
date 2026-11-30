import type { Metadata } from 'next'
import AuthSplitView from '@/components/portal/auth-split-view'
import { getSignUpGate } from '@/lib/onboarding/submission'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Create Your Account — Miux Studio',
  robots: { index: false, follow: false },
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>
}) {
  const params = await searchParams
  const referenceId = typeof params.ref === 'string' ? params.ref : undefined
  let prefillEmail = ''

  if (referenceId) {
    try {
      const gate = await getSignUpGate(referenceId)
      if (gate.submission?.email) {
        prefillEmail = gate.submission.email
      }
    } catch {
      // Allow direct account creation even when database is unavailable
    }
  }

  return <AuthSplitView mode="sign-up" defaultEmail={prefillEmail} />
}
