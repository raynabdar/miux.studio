import { z } from 'zod'
import { BUDGET_RANGES, PROJECT_TYPES } from '@/lib/schemas'
import { isDisposableEmail } from '@/lib/security/disposable-emails'
import { REFERENCE_ID_PATTERN } from '@/lib/reference-id'

const asTrimmedString = (value: unknown) =>
  typeof value === 'string' ? value.trim() : ''

export const emailField = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toLowerCase() : ''),
  z
    .string()
    .min(1, 'Please enter your email address')
    .email('Please enter a valid email address')
    .max(254)
    .refine((value) => !isDisposableEmail(value), {
      message: 'Please use a permanent email address — temporary inboxes are not accepted.',
    })
)

export const startSubmissionSchema = z.object({
  fullName: z.preprocess(
    asTrimmedString,
    z.string().min(2, 'Please enter your full name').max(120)
  ),
  email: emailField,
  company: z.preprocess(
    asTrimmedString,
    z.string().min(2, 'Please enter your company or organization').max(160)
  ),
  service: z.preprocess(
    asTrimmedString,
    z.enum(PROJECT_TYPES, 'Please select a service')
  ),
  budgetRange: z.preprocess(
    asTrimmedString,
    z.enum(BUDGET_RANGES, 'Please select a budget range')
  ),
  message: z.preprocess(
    asTrimmedString,
    z
      .string()
      .min(10, 'Please share at least 10 characters about your project')
      .max(5000, 'Please keep your message under 5,000 characters')
  ),
  meetingPreference: z.preprocess(
    asTrimmedString,
    z.enum(['yes', 'no'], 'Please choose whether you are open to a meeting')
  ),
})

export type StartSubmissionInput = z.infer<typeof startSubmissionSchema>

export const acknowledgeMeetingSchema = z.object({
  referenceId: z.preprocess(
    asTrimmedString,
    z.string().regex(REFERENCE_ID_PATTERN, 'Invalid reference ID')
  ),
})
