import { buildContactEmail, getContactMailConfig } from '@/lib/contact-mail'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { contactSchema } from '@/lib/schemas'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const ip = clientIp(request)
  const limited = rateLimit(`contact:${ip}`)
  if (!limited.ok) {
    return Response.json(
      { ok: false, error: 'Too many enquiries. Please wait a few minutes and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((limited.retryAfterMs ?? 60000) / 1000)),
        },
      },
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ ok: false, error: 'Please send a valid enquiry.' }, { status: 400 })
  }

  const parsed = contactSchema.safeParse(payload)
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || 'Please check the form and try again.',
      },
      { status: 400 },
    )
  }

  if (parsed.data.website?.trim()) {
    return Response.json({ ok: true })
  }

  const config = getContactMailConfig()
  if (!config.apiKey) {
    return Response.json(
      {
        ok: false,
        fallback: 'mailto',
        error: 'Email delivery is not configured yet.',
      },
      { status: 503 },
    )
  }

  const email = buildContactEmail(parsed.data)

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: parsed.data.email,
        subject: email.subject,
        text: email.text,
        html: email.html,
      }),
    })

    if (!response.ok) {
      return Response.json(
        {
          ok: false,
          error: 'We could not send your enquiry just now. Please try again or email us directly.',
        },
        { status: 502 },
      )
    }
  } catch {
    return Response.json(
      {
        ok: false,
        error: 'We could not send your enquiry just now. Please try again or email us directly.',
      },
      { status: 502 },
    )
  }

  return Response.json({ ok: true })
}
