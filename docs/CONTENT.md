# Official content and publication

> **This edition:** registration uses Google Forms, Apps Script and offline payment confirmation ([REGISTRATION.md](REGISTRATION.md)). Sections below about the Cloudflare Worker, D1, Razorpay or online checkout describe the original `PruvCode/Rubaru-website` repository and do not apply here.

The organizer Q&A dated 10 October 2026 supersedes the handoff placeholder events. The organizer explicitly authorized the event reveal on 11 October 2026. RUBARU: MAITRI now appears with confirmed date, timings, venue, activities, eligibility, inclusions, rules and early-bird/regular prices. Its custom registration form is public; payment collection remains disabled pending the next phase. pnpm build runs a publication scan over the entire output.

## Where to edit

config/site.json contains approved public community copy, links, history and feature defaults. apps/web/src/content/events/ contains public event projections only. config/private/events.json contains confidential server event planning, eligibility and pricing; it is ignored by Git and is never imported by Astro or Vite. A blank example is committed. Public values go in apps/web/.env; server secrets go in apps/api/.dev.vars locally and Wrangler secrets in production. Never prefix private values with PUBLIC_.

## Current public structure

About, History, Meet the Team, Join Rubaru, Upcoming Events, Past Events and Media use the existing type, palette and illustration system. Join Rubaru goes to Applications Opening Soon: organizing-team recruitment, with no form or invented eligibility. The launch appears only in History, dated 8 September 2026, via Instagram and WhatsApp. Imperium is acknowledged as a milestone; its archive placement remains undecided. Team profiles and official contact links remain unavailable until supplied and approved.

Garba Night, Next Experience, Jamming Session and the old esports archive are removed from production. The archive has an honest empty state. The homepage's four illustrated cards are labelled as story illustrations, not photographs of completed events. They retain the approved artwork and choreography. Original placeholder content survives only under content/legacy in the isolated dist-test verification build; never deploy that directory.

## Official reveal and completed-event release

Only an organizer decision can change private revealed, registrationOpen or completed flags. Dates never switch these states. After the reveal is authorized, review the private content object; do not add tentative schedule entries, pending FAQs or unapproved contacts.

1. Set revealed in private configuration only when the official reveal is authorized. Supply approved public content.
2. Run node scripts/event-release.mjs prepare <event-slug>.
3. Review the ignored <event-slug>-public-preview.json. The apply command requires that it still matches the approved private content.
4. Run node scripts/event-release.mjs apply <event-slug>, then pnpm verify.
5. Update the private R2 event configuration separately (see OPERATIONS.md), and deploy the production build.

A completed event additionally requires completed=true and a verified archive.recap. Add approved media and highlights only when they exist. The showcase is never generated solely because the event date passed.

## Organizer decisions still required

- Recruitment eligibility and application opening date. Event reveal and current early-bird availability are authorized.
- College-email domains, verified eligible-student roster and invited-senior list. Server pricing derives the category from this roster, not a browser selection.
- Final program; entry/ticket/check-in format; procedure for students without issued college IDs.
- Accessibility verification, official email/Instagram/WhatsApp details, final menu, performers, guests and sponsors.
- Approved event FAQs and refund/cancellation wording; registration privacy notice, retention policy and notice version.
- Individual consent for team names, roles and photos.
- Imperium archive placement. No launch, Jamming Session or Agomoni archive cards.
- Media consent policy (Q59), its version, protected evidence location and removal-request process. The suggested policy is not published as a confirmed policy. Publication is blocked while no policy is configured.
- Cloudflare domain/account, Access identities, Digharsh’s reviewer email, Razorpay credentials/webhook and verified email sender.

Confirmed public event details and fees are now published. The eligibility roster, invitations, provider secrets and unpublished planning remain private. Displayed prices are generated from the server pricing configuration by the release script. No personal telephone numbers, sponsor claims, FAQs or unconfirmed accessibility facilities are published.

## Media publication

/admin/ is the media desk, protected by Cloudflare Access and verified JWTs. Authorized uploaders submit private photos/videos with alt text, credit and a protected consent-record reference. Only Digharsh’s configured reviewer identity can approve and publish. Approved community photos nominated for the homepage appear as a curated set when at least three exist, capped at six. Event media additionally requires the event to be explicitly revealed and completed. See ADMIN.md.
