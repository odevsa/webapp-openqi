import { defineConfig, devices } from '@playwright/test';

const port = 4173;

export default defineConfig({
	testDir: 'tests/e2e',
	testMatch: '**/*.e2e.ts',
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	// In the CI, each failure becomes a public annotation of the commit.
	reporter: process.env.CI ? [['github'], ['list']] : 'list',
	use: { baseURL: `http://localhost:${port}` },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 320, height: 640 } } }
	],
	webServer: {
		command: `npm run build:preview && npm run preview -- --port ${port} --strictPort`,
		port,
		reuseExistingServer: false,
		timeout: 120_000
	}
});
