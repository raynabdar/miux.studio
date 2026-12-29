import { escapeHtml, getContactMailConfig, sendResendEmail } from '@/lib/contact-mail'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { teardownSchema } from '@/lib/schemas'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const limited = rateLimit(`teardown:${clientIp(request)}`)
  if (!limited.ok) {
    return Response.json(
      { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' },
      { status: 429 },
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ ok: false, error: 'Please send a valid teardown request.' }, { status: 400 })
  }

  const parsed = teardownSchema.safeParse(payload)
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Please check the form and try again.' },
      { status: 400 },
    )
  }

  if (parsed.data.company?.trim()) {
    return Response.json({ ok: true })
  }

  const config = getContactMailConfig()
  if (!config.apiKey) {
    return Response.json(
      { ok: false, fallback: 'mailto', error: 'Email delivery is not configured yet.' },
      { status: 503 },
    )
  }

  const lines = [
    `Name: ${parsed.data.name}`,
    `Email: ${parsed.data.email}`,
    `Website: ${parsed.data.website}`,
    `Focus: ${parsed.data.focus}`,
    parsed.data.notes ? `Notes: ${parsed.data.notes}` : null,
  ].filter((line): line is string => Boolean(line))

  const owner = await sendResendEmail({
    to: config.to,
    replyTo: parsed.data.email,
    subject: `[MIUX STUDIO] Teardown request — ${parsed.data.website}`,
    text: lines.join('\n'),
    html: lines.map((line) => `<p>${escapeHtml(line)}</p>`).join(''),
  })

  if (!owner.ok) {
    return Response.json(
      { ok: false, error: 'We could not send the request just now. Please try again or email us directly.' },
      { status: 502 },
    )
  }

  await sendResendEmail({
    to: parsed.data.email,
    replyTo: config.to,
    subject: 'We received your Miux Studio teardown request',
    text: `Hi ${parsed.data.name},\n\nThanks for requesting a teardown of ${parsed.data.website}. We will send the written review within two working days.\n\nMiux Studio`,
    html: `<p>Hi ${escapeHtml(parsed.data.name)},</p><p>Thanks for requesting a teardown of ${escapeHtml(parsed.data.website)}. We will send the written review within two working days.</p><p>Miux Studio</p>`,
  })

  return Response.json({ ok: true })
}
