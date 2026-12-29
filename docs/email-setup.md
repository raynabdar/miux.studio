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
6. In **DNS**, replace the existing `v=spf1 -all` TXT record. Keep only the SPF value Cloudflare Email Routing provides. Do not leave `-all` in place, and do not add a second SPF TXT record.

Cloudflare documents this flow at [Email Routing](https://developers.cloudflare.com/email-routing/).

## 2. Verify the domain in Resend

1. Sign in at [resend.com](https://resend.com) and add the domain `miux.studio`.
2. Copy the DKIM, SPF, and return-path records Resend shows for that domain. The dashboard is the source of truth for names and values.
3. In Cloudflare DNS, add those records exactly as Resend lists them.
4. If Resend's SPF include and Cloudflare Email Routing's SPF both need to exist, merge them into **one** TXT record. Do not publish two SPF records.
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

Then redeploy. After that, `/contact` posts to `/api/contact`, Resend sends the enquiry, and replies go to the visitor because `reply-to` is set to their address.

`CONTACT_FROM_EMAIL` must use a domain Resend has verified. If the domain is not verified yet, sending will fail even if the API key is present.
