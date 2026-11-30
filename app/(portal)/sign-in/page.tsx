import type { Metadata } from 'next'
import AuthSplitView from '@/components/portal/auth-split-view'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sign In — Miux Studio',
  robots: { index: false, follow: false },
}

export default function SignInPage() {
  return <AuthSplitView mode="sign-in" />
}
