# MAITRI public release refinement — 13 October 2026

Registrations and payments remain disabled. No R2, new payment credentials, live transactions or database migrations are part of this release.

## Changes and causes

- CONNECT content followed a fixed cover-fit artboard and could crop on short or narrow viewports. The director now exposes the visible viewport in artboard coordinates; a grid keeps the quote and card inside those bounds while preserving the artwork and camera. The chapter label clears the navigation, and the card has a solid forest background for readability.
- Two-column numbered lists inherited a rule that hid their last child, which was their body text. Both shared event styles and site styles now keep that text visible. Phone headings, gutters and section spacing scale down; contact cards wrap long addresses.
- The event status bar is in normal document flow on phones and accounts for safe-area padding.
- The events chapter uses a smaller two-line heading, aligned card and supporting copy. It retains the existing circles, characters and negative space. Tablet navigation uses the existing native menu.
- The complete story audit also found cover-fit cropping in other portrait-tablet chapters and headings under the navigation on 320-pixel phones. Portrait tablets now reuse the existing mobile composition, fitted in full; short phones keep their headings clear of the navigation. Medium landscape screens align headings and controls to the visible artboard. Desktop and standard-phone illustration comparisons are preserved, and first-paint/client fitting use the same rules.
- Inactive community placeholders are replaced with the supplied Instagram profile. Contact, privacy and disclaimer pages use the shared layout/footer. The footer includes legal/support links and Pruthvi Gowda's LinkedIn credit.
- Terms distinguish ordinary voluntary cancellation/no-show restrictions from reconciliation, refund exceptions and applicable law. Privacy states the approved purpose-based manual retention, with no invented deletion schedule or security certification.
- Essential homepage content remains server rendered when JavaScript is unavailable, a download fails, or an animation callback throws.

## Prices and protected records

| Cohort | Early / allocation | Regular / allocation |
| --- | --- | --- |
| First year, 1613–1852 | ₹489 / 48900 paise / 25 | ₹639 / 63900 paise / 75 |
| Second year, 1401–1612 | ₹689 / 68900 paise / 10 | ₹839 / 83900 paise / 65 |

Total capacity remains 175. Update only the private D1 event configuration using the validated, gitignored configuration. Existing registrations, holds, orders and payment amounts must never be rewritten. D1 configuration history and a Time Travel bookmark provide the rollback reference. The registration deadline remains 23 October 2026, 23:59 IST; the notice version is `maitri-2026-v2`.

## Verification

The existing money/inventory concurrency test now consumes the published prices and checks all 175 test gateway Orders, including currency and each tier's quantity. Historical migration amounts remain unchanged. Worker runtime tests exercise concurrent registration, last-seat races, webhook/expiry races, authorization and no-R2 behavior.

Responsive browser checks cover 320×640, 360×800, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900 and 1920×1080. They check content visibility, bounds, tablet menu, prices, legal/contact links, footer credit, horizontal overflow, reduced motion and failure fallback. Chromium also sends native touch input; WebKit runs the same responsive content checks. Automated axe checks reject serious/critical findings.

Original visual comparisons remain for unchanged story stops and illustration artwork. Opening identity copy, CONNECT, events, community and footer have separate reviewed October 13 baselines. Transition comparisons retain the original art/camera checks while hiding the intentionally revised editorial UI and the card exit that depends on its geometry. CI runs lint, types, unit tests, workerd/D1 checks, publication/secret checks, dependency audit, browser suites, performance and size budgets.

The public description, About/Team pages, homepage introduction, footer, event terms, Privacy Policy and Disclaimer identify Rubaru as an unofficial, student-led community of IIIT Kalyani. The independence statement explicitly rules out institute affiliation, sponsorship and endorsement. Portrait tablets use the existing mobile composition with containment; landscape tablets retain the desktop composition with headings positioned inside the visible viewport. Eight unit cases check first-paint and runtime fit agreement.

## Release sequence and remaining live-sales gates

Require successful CI before staging; verify staging in a browser before production. Recheck production D1/configuration and closed-sales flags immediately before updating prices. Preserve existing encrypted secrets, Google identity settings and production custom-domain attachment. Run HTTPS, redirects, public-page and protected-API smoke checks on the real hostname after deployment.

Razorpay credential setup remains with the organizer. Merchant/application verification, gateway webhook configuration and a successful authorized real gateway transaction are still required before enabling live payments or registrations. Institutional student Google sign-in and operational email/alert delivery need their release checks too. Browser emulation does not certify every physical device, and this review is not a legal-compliance certification.
