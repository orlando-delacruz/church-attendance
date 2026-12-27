import { defineConfig } from '@playwright/test'
import { API, APP } from './tests/e2e/fixtures.js'

export default defineConfig({
    testDir: 'tests/e2e',
    fullyParallel: true,
    workers: 6,
    timeout: 60_000,
    expect: { timeout: 7_000 },
    use: { actionTimeout: 15_000, baseURL: APP, serviceWorkers: 'block', viewport: { width: 1280, height: 850 } },
    webServer: {
        // Built with a fake backend address, so tests can never reach the live database.
        command: `npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port ${new URL(APP).port} --strictPort --host 127.0.0.1`,
        url: APP,
        reuseExistingServer: false,
        timeout: 180_000,
        env: { VITE_SUPABASE_URL: API, VITE_SUPABASE_ANON_KEY: 'test-key' },
    },
})
