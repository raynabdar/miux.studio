import { OnboardingGate } from '@/components/onboarding-gate'
import { OnboardingIntake } from '@/components/onboarding-intake'
import { canAccessOnboarding } from '@/lib/onboarding-access'

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>
}) {
  const { code } = await searchParams
  if (!canAccessOnboarding(code)) return <OnboardingGate />
  return <OnboardingIntake accessCode={code ?? ''} />
}
