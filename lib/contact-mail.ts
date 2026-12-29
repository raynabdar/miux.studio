import type { ContactInput } from '@/lib/schemas'

export const DEFAULT_CONTACT_TO_EMAIL = 'hello@miux.studio'
export const DEFAULT_CONTACT_FROM_EMAIL = 'Miux Studio <hello@miux.studio>'

export function getContactMailConfig() {
  return {
    apiKey: process.env.RESEND_API_KEY?.trim() || '',
    to: process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_CONTACT_TO_EMAIL,
    from: process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_CONTACT_FROM_EMAIL,
  }
}

export async function sendResendEmail(input: {
  to: string | string[]
  replyTo?: string
  subject: string
  text: string
  html: string
}) {
  const config = getContactMailConfig()
  if (!config.apiKey) {
    return { ok: false as const, missingKey: true }
  }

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
        to: Array.isArray(input.to) ? input.to : [input.to],
        reply_to: input.replyTo,
        subject: input.subject,
        text: input.text,
        html: input.html,
      }),
    })

    if (!response.ok) return { ok: false as const, missingKey: false }
    return { ok: true as const, missingKey: false }
  } catch {
    return { ok: false as const, missingKey: false }
  }
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function buildContactEmail(data: ContactInput) {
  const subject = `[MIUX STUDIO] ${data.projectType} inquiry from ${data.name}`
  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.company ? `Company: ${data.company}` : null,
    `Project Type: ${data.projectType}`,
    data.budget ? `Budget Range: ${data.budget}` : null,
    '',
    data.message,
  ]
    .filter((line) => line !== null)
    .join('\n')

  const html = `
    <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
    ${data.company ? `<p><strong>Company:</strong> ${escapeHtml(data.company)}</p>` : ''}
    <p><strong>Project type:</strong> ${escapeHtml(data.projectType)}</p>
    <p><strong>Budget:</strong> ${escapeHtml(data.budget)}</p>
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(data.message).replaceAll('\n', '<br />')}</p>
  `

  return { subject, text, html }
}
