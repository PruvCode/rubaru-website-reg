# Agent instructions

Preserve the premium Astro site and animation behavior. Native registration uses the separate `apps/worker` relay and `integrations/apps-script-intake`; read `docs/REGISTRATION.md` and `docs/GOOGLE-SETUP.md` first.

Only PruvCode/rubaru-website-reg is writable. Preserve Claude baseline ff44822. Do not change the original repo, production domain, rubaru/rubaru-staging Workers, D1, secrets or payment code. The only deployment here is rubaru-reg-preview with no routes or storage bindings.

Script A stays private. Code.gs in apps-script-intake belongs only in separate C; PrivateImport.gs belongs only in private A. The old integrations/google-apps-script directory is historical and must never replace the existing 22-column A ledger.

Use pnpm 10.28.0 and Node 24. Run lint, typecheck, unit tests, build/publication guard, size budgets, native registration Playwright tests and a secret scan. Never describe mocks as successful Google integration. Public registration must remain closed until exact email serial ranges and owner authorization are verified.

Commit author PruvCode; no AI attribution trailers. Do not modify SVG/stage design for registration work.
