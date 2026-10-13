// Exposes the ported engine under the prototype's global name so the prototype's test suite can drive it unchanged.
import { mountHomepage, STOPS } from '@rubaru/stage';
(globalThis as any).Rubaru = { mountHomepage, STOPS };
