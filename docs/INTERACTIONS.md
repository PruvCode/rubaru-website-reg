# Website interaction layer

The approved animated homepage and the dedicated event, archive, media and registration pages share one navigation system. The approved story choreography and rendering remain unchanged.

## Cursor and life

apps/web/src/lib/life.ts adds pointer feedback on devices with a fine pointer and hover. The native cursor remains visible. Four token-coloured pixel squares appear beside interactive surfaces; cards lean by at most 0.65 degrees and translate at most 3 pixels, while buttons and character discs translate at most 2 pixels. Static characters' existing data-face groups glance toward the pointer within their original rig. Event-page art and the photographer enter over 380 ms. All new motion uses transform/individual translate/rotate or opacity; reactions last 240–320 ms. No animation library or additional runtime dependency was added.

A held homepage world gets restrained scenery depth: sky up to 3 px horizontally, distant layers 4 px, character layer 1.5 px in the opposite direction. No world progress, rig transform, camera transform or director state is written. The adapter reads the public stage lifecycle and removes its offsets immediately on transitions, commits, modal lightboxes and resizes. It does not queue input. Deterministic tests with ambient disabled remain neutral.

Pointer updates are coalesced into one scheduled callback per browser frame. There is no new perpetual animation loop. Geometry is cached for the hovered surface and invalidated after scrolling. Non-inherited translate/rotate properties are written only to cached active-world layers, hovered controls and facial groups. No per-frame root attribute or inherited CSS variable is written, so hidden/prefetched artwork does not incur subtree style recalculation. Leaving the window, using the keyboard, changing motion preference or hiding the document resets the pointer.

Touch/coarse pointers have no synthetic cursor or magnetic effects. Keyboard focus reveals the same card accent. Native controls retain their original dimensions and focus outlines.

## Motion preference

The footer text control, Reduce motion / Motion on, is available on every page. On the homepage it calls the preserved stage API immediately. rubaru:motion in localStorage carries the choice across routes; prefers-reduced-motion always takes precedence over optional effects. A stored pause also stops the existing decorative sway/drift/twinkle/status pulse styles. Checkout state and status polling continue while visual motion is paused.

## Navigation and honest responses

The shared native dialog mobile menu is present on the homepage and static pages, with explicit Tab/Shift+Tab wrapping, Escape, a close control and restored focus. Its keyboard events stay inside the dialog and cannot advance the story. Homepage links use the director's existing ANCHORS mapping; navigating back from another page also resolves these aliases before mounting. The event and media links preserve their held stop when returning through browser Back.

The memories layer is a full-viewport host. Its transparent background no longer intercepts the archive/gallery CTA; only the interactive memory cards receive pointer events. This is a CSS hit-area fix, with no story or illustration change.

No official WhatsApp or Instagram URL has been supplied. Their previously inert homepage buttons now open the existing design language's coming-soon response with a working Explore events link. No invitation, subscription or social URL is invented. Supply verified links before public launch. Real event fees remain null and registration remains unavailable until configured; the complete mock payment flow and live provider contract remain as documented in PAYMENTS.md.

## Verification

pnpm verify covers the original director/parity/payment/gallery suites and tests/e2e/life.spec.ts: actual pointer responses, transition isolation, preferences, touch, focus, all mobile menu aliases, cross-page deep links and real CTA navigation. Current results and screenshots are recorded in verification/interactions/REPORT.md.
