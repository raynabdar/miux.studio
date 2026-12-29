import { SITE } from '@/lib/data'
import type { ContactInput } from '@/lib/schemas'

export function buildContactMailto(data: ContactInput, to: string = SITE.email) {
  const subject = `[MIUX STUDIO] ${data.projectType} inquiry from ${data.name}`
  const body = [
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

  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
