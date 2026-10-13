import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
/** Astro 6.3 rejects style-src-attr in configuration. Its global island style hashes disable unsafe-inline for attributes. Preserve script/style element hashes and permit the procedural art's style attributes explicitly. */
export default function styleAttributes(): AstroIntegration {
  return {
    name: 'rubaru-style-attributes',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        for (const entry of await readdir(root, { recursive: true })) {
          if (!entry.endsWith('.html')) continue;
          const file = path.join(root, entry);
          const html = await readFile(file, 'utf8');
          const updated = html.replace(
            /(<meta[^>]+http-equiv="Content-Security-Policy"[^>]+content=")([^"]*)(")/gi,
            (_all, a, policy, b) => a + policy + "; style-src-attr 'unsafe-inline'" + b,
          );
          await writeFile(file, updated);
        }
      },
    },
  };
}
