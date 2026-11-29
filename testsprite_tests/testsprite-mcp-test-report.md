## 1️⃣ Document Metadata

- **Project:** miux.studio
- **Test date:** 2026-11-30
- **Test type:** TestSprite frontend, production build
- **Scope:** Public, read-only browser testing
- **Build:** `pnpm build` succeeded
- **Results:** [TestSprite dashboard](https://www.testsprite.com/dashboard-v3/o/c3ae342c-edc5-597e-9cd2-8379c78bc538/projects/mcp/8ccce2fc-60ae-5f1d-bb1d-68d0201f390e)

## 2️⃣ Requirement Validation Summary

| Requirement group | Test cases | Passed | Failed | Blocked | Summary |
|---|---|---:|---:|---:|---|
| Public marketing navigation | TC022, TC023, TC028 | 2 | 1 | 0 | Homepage-to-case-study and homepage-to-blog navigation passed. The portfolio grid was reported blank in the browser screenshot. |
| Public enquiry and onboarding | TC001, TC003, TC011, TC012, TC018, TC029 | 0 | 1 | 5 | Form rendering was observed, but submissions were intentionally not made. TC018 reported no validation feedback on blur; submission-triggered validation was not tested. |
| Authentication entry and access control | TC002, TC004, TC024 | 0 | 1 | 2 | Sign-in and sign-up pages returned internal errors during the run; unauthenticated client access also failed when redirected to sign-in. |
| Client and team portal workflows | TC008, TC009, TC010, TC015, TC016, TC019 | 0 | 0 | 6 | Not exercised because authentication and protected-data access were out of scope. |
| Admin workflows | TC006, TC007, TC013, TC014, TC017, TC020, TC021, TC025, TC026, TC027, TC030 | 0 | 0 | 11 | Not exercised because sign-in, admin access, and data changes were out of scope. |
| Meeting booking | TC005 | 0 | 0 | 1 | The scheduler remained on its loading state; no booking was made. |

### Failed or incomplete observations

- **TC018 — Teardown validation:** TestSprite saw no feedback after blurring an invalid or empty URL field. It did not submit the form, so submit-triggered validation remains unverified; this is not yet a confirmed defect.
- **TC024 — Unauthorized client access:** The redirect reached a sign-in URL, but the page displayed an internal server error. Direct local requests to `/sign-in` and `/sign-up` also timed out during follow-up.
- **TC028 — Portfolio grid:** The portfolio route returned HTTP 200, but TestSprite reported a blank main-content screenshot despite finding project names and links in page state.

## 3️⃣ Coverage & Matching Metrics

- **Total cases:** 30
- **Passed:** 2 (6.67%)
- **Failed:** 3 (10.00%)
- **Blocked by read-only/auth restrictions:** 25 (83.33%)
- **Public routes returning HTTP 200 in local follow-up:** `/`, `/contact`, `/teardown`, `/meeting`, `/work`, `/blogs`
- **Public routes timing out in local follow-up:** `/onboarding`, `/sign-in`, `/sign-up`

The test run covered public navigation and visible page states. It did not validate successful form submissions, authenticated journeys, admin operations, or persistent data changes.

## 4️⃣ Key Gaps / Risks

- Investigate the local server errors/timeouts on `/sign-in`, `/sign-up`, and `/onboarding`; the Next.js server logged proxy socket-hang-up errors during those requests.
- Recheck the portfolio grid in a browser to determine whether the blank screenshot reflects a rendering issue or a visual-test timing/capture problem.
- Test teardown validation by submitting an invalid form only in a safe test environment after confirming that the request cannot create real records or trigger notifications.
- The production build passed, but this run is not an end-to-end pass: most cases were blocked by design, and the interactive meeting scheduler was not ready during the test.
