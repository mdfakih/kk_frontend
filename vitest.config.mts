import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: { provider: 'v8', include: ['src/lib/**', 'src/content/**'], exclude: ['src/lib/api/directory.ts', 'src/lib/api/types.ts', 'src/content/i18n/types.ts'] },
  },
})
