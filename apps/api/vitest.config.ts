import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globalSetup: './tests/globalSetup.ts',
    // Tests share one SQLite file, so run test files one after another.
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'test-secret-that-is-long-enough-for-hs256-signing',
      CORS_ORIGINS: 'http://localhost:5173,http://localhost:5174',
      UPLOADS_DIR: 'test-uploads',
    },
  },
})
