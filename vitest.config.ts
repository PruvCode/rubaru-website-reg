import path from 'node:path';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  resolve: {
    alias: {
      valibot: path.resolve('packages/contracts/node_modules/valibot/dist/index.mjs'),
      ...Object.fromEntries(
        ['art', 'ui', 'stage', 'tokens', 'contracts'].map((n) => [
          '@rubaru/' + n,
          path.resolve('packages/' + n + '/src/index.ts'),
        ]),
      ),
    },
  },
  define: { __RUBARU_FIXTURES__: 'true' },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'happy-dom',
    environmentOptions: {
      happyDOM: {
        settings: { disableJavaScriptFileLoading: true, handleDisabledFileLoadingAsSuccess: true },
      },
    },
    restoreMocks: true,
    maxWorkers: 2,
  },
});
