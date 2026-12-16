import { defineConfig, devices } from '@playwright/test';
import { DEFAULT_PORT as PREVIEW_PORT } from './scripts/serve-static';

// A cold build on a CI runner can pass Playwright's default of a minute
const BUILD_AND_SERVE_TIMEOUT_MS = 180_000;

export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.e2e.ts',
	// A test.only left in by mistake must fail in CI, not skip every other test
	forbidOnly: Boolean(process.env.CI),
	// The built site, not the dev server, so that a prerender fault shows. It
	// never reuses a server already on the port, which could be serving an old
	// build: the tests refuse to start instead.
	webServer: {
		command: 'npm run build && npm run preview',
		port: PREVIEW_PORT,
		timeout: BUILD_AND_SERVE_TIMEOUT_MS
	},
	use: { baseURL: `http://localhost:${String(PREVIEW_PORT)}` },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'phone', use: { ...devices['Pixel 7'] } }
	]
});
