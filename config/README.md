# Editable configuration

- site.json: approved public copy, public links, feature defaults and publication state. No confidential planning data belongs here.
- apps/web/.env: public browser values, copied from .env.example (only `PUBLIC_SITE_URL`). This build has no server secrets.
- integrations/google-apps-script/Config.gs: prices, capacities, registration-number ranges, deadline and the primary administrator. A unit test keeps it in step with the public event record.

Public event records live in apps/web/src/content/events/ (RUBARU: MAITRI, IMPERIUM, Jamming Session, Next Experience); every build, including the test build, uses them. MAITRI facts and prices live only in events/freshers-party.json and integrations/google-apps-script/Config.gs, and a unit test keeps the two in step. Production builds reject fixture assets, unpublished event information and payment-gateway code.
