# Email setup for miux.studio

The site sends contact-form mail through [Resend](https://resend.com). `hello@miux.studio` can receive mail only after Cloudflare Email Routing is enabled. DNS for `miux.studio` is on Cloudflare.

Do not invent DNS values. Copy every record from the Cloudflare and Resend dashboards.

## Current DNS problem

- There are no MX records, so mail to `hello@miux.studio` cannot be delivered.
- The existing SPF TXT record is `v=spf1 -all`, which tells receivers to reject mail for the domain.
- Until routing and Resend DNS are in place, the contact form falls back to opening a prefilled `mailto:` if `RESEND_API_KEY` is missing.

## 1. Receive mail with Cloudflare Email Routing

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com/) and select `miux.studio`.
2. Go to **Email** → **Email Routing**.
3. Enable Email Routing. Cloudflare will offer to add the MX records and the SPF TXT record it needs.
4. Create a custom address `hello@miux.studio` and forward it to the owner's inbox.
5. Confirm the destination address from the verification email Cloudflare sends.
6. In **DNS**, replace the existing `v=spf1 -all` TXT record at the name Cloudflare shows. Keep only the SPF value Cloudflare Email Routing provides for that same name. Do not leave `-all` in place, and do not add a second SPF TXT record on that same name.

Cloudflare documents this flow at [Email Routing](https://developers.cloudflare.com/email-routing/).

## 2. Verify the domain in Resend

1. Sign in at [resend.com](https://resend.com) and add the domain `miux.studio`.
2. Copy the DKIM, SPF, and return-path records Resend shows for that domain. The dashboard is the source of truth for names and values.
3. In Cloudflare DNS, add those records exactly as Resend lists them.
4. Keep each dashboard-provided DNS name unchanged. SPF must be unique **per identical DNS name**, not across the whole zone. If Cloudflare Email Routing and Resend both publish SPF on the same name, merge those values into one TXT record for that name. If Resend places SPF on a different name, such as `send`, leave that record separate.
5. Wait until Resend marks the domain verified.
6. Create an API key in Resend.

Resend's domain docs: [resend.com/docs/dashboard/domains/introduction](https://resend.com/docs/dashboard/domains/introduction).

## 3. Add Vercel environment variables and redeploy

In the Vercel project for this site, add:

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | The Resend API key |
| `CONTACT_TO_EMAIL` | `hello@miux.studio` (optional; this is the default) |
| `CONTACT_FROM_EMAIL` | `Miux Studio <hello@miux.studio>` (optional; this is the default) |
| `ONBOARDING_ACCESS_CODES` | Comma-separated private codes, for example `acme-2026,northline-2026` |

Then redeploy. After that, `/contact` posts to `/api/contact`, Resend sends the enquiry, and replies go to the visitor because `reply-to` is set to their address.

`CONTACT_FROM_EMAIL` must use a domain Resend has verified. If the domain is not verified yet, sending will fail even if the API key is present.

The public site still displays `hello@miux.studio`. If `RESEND_API_KEY` is missing, the mailto fallback also uses that public address. `CONTACT_TO_EMAIL` is the Resend destination and can differ, but keep it equal to `hello@miux.studio` unless you intentionally want enquiries delivered somewhere else.

## Onboarding private links

`/onboarding` is for confirmed clients. Send a link in this form:

`https://www.miux.studio/onboarding?code=acme-2026`

The `code` value must match one of the comma-separated values in `ONBOARDING_ACCESS_CODES`. Without a valid code, visitors see a gate that points them to `/contact`.

If `ONBOARDING_ACCESS_CODES` is empty, `/onboarding` stays reachable in development and is gated in production.

Teardown and onboarding submissions use the same Resend variables as the contact form. Owner emails set `reply-to` to the submitter. The submitter also receives a confirmation email.
