export function getOnboardingAccessCodes() {
  return (process.env.ONBOARDING_ACCESS_CODES ?? '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean)
}

export function canAccessOnboarding(code?: string | null) {
  const codes = getOnboardingAccessCodes()
  if (codes.length === 0) return process.env.NODE_ENV !== 'production'
  return Boolean(code && codes.includes(code))
}
