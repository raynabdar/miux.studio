import { escapeHtml, getContactMailConfig, sendResendEmail } from '@/lib/contact-mail'
import { canAccessOnboarding } from '@/lib/onboarding-access'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { intakeSchema } from '@/lib/schemas'

export const runtime = 'nodejs'

function briefLines(data: ReturnType<typeof intakeSchema.parse>) {
  return [
    `Company: ${data.company}`,
    `Contact: ${data.contactName}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    `Services: ${data.services.join(', ')}`,
    `Goals: ${data.goals}`,
    `Audience: ${data.audience}`,
    `Timeline: ${data.timeline}`,
    `Budget: ${data.budget}`,
    `Brand assets: ${data.hasBrandAssets}`,
    data.assetNotes ? `Asset notes: ${data.assetNotes}` : null,
    data.website ? `Website: ${data.website}` : null,
    `Next step preference: ${data.communication}`,
    data.notes ? `Notes: ${data.notes}` : null,
  ].filter((line): line is string => Boolean(line))
}

export async function POST(request: Request) {
  const limited = rateLimit(`onboarding:${clientIp(request)}`, 4)
  if (!limited.ok) {
    return Response.json(
      { ok: false, error: 'Too many submissions. Please wait a few minutes and try again.' },
      { status: 429 },
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ ok: false, error: 'Please send a valid brief.' }, { status: 400 })
  }

  const parsed = intakeSchema.safeParse(payload)
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Please check the brief and try again.' },
      { status: 400 },
    )
  }

  if (!canAccessOnboarding(parsed.data.accessCode)) {
    return Response.json({ ok: false, error: 'This onboarding link is not valid.' }, { status: 403 })
  }

  if (parsed.data.honeypot.trim()) {
    return Response.json({ ok: true })
  }

  const config = getContactMailConfig()
  if (!config.apiKey) {
    return Response.json(
      { ok: false, fallback: 'mailto', error: 'Email delivery is not configured yet.' },
      { status: 503 },
    )
  }

  const lines = briefLines(parsed.data)
  const owner = await sendResendEmail({
    to: config.to,
    replyTo: parsed.data.email,
    subject: `[MIUX STUDIO] Onboarding brief — ${parsed.data.company}`,
    text: lines.join('\n'),
    html: lines.map((line) => `<p>${escapeHtml(line)}</p>`).join(''),
  })

  if (!owner.ok) {
    return Response.json(
      { ok: false, error: 'We could not send the brief just now. Please try again or email us directly.' },
      { status: 502 },
    )
  }

  await sendResendEmail({
    to: parsed.data.email,
    replyTo: config.to,
    subject: 'We received your Miux Studio onboarding brief',
    text: `Hi ${parsed.data.contactName},\n\nThanks for sending the onboarding brief for ${parsed.data.company}. We will review it and follow up with the next step.\n\nMiux Studio`,
    html: `<p>Hi ${escapeHtml(parsed.data.contactName)},</p><p>Thanks for sending the onboarding brief for ${escapeHtml(parsed.data.company)}. We will review it and follow up with the next step.</p><p>Miux Studio</p>`,
  })

  return Response.json({ ok: true })
}
