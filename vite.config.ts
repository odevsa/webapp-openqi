import { createHash } from 'node:crypto';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { compilerOptions } from './tools/i18n/compiler-options.ts';
import { bootScript } from './src/lib/infrastructure/preferences/boot-script.ts';

const bootScriptHash = createHash('sha256').update(bootScript).digest('base64');

/**
 * Hash of the style attribute of SvelteKit's route announcer, which hides it from view. It is the
 * only inline style allowed. If SvelteKit changes it, the end-to-end tests report the new hash.
 */
const routeAnnouncerStyleHash = 'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo=';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['none'],
					'script-src': ['self', `sha256-${bootScriptHash}`],
					'style-src': ['self', 'unsafe-hashes', routeAnnouncerStyleHash],
					'img-src': ['self'],
					'font-src': ['self'],
					'connect-src': ['self'],
					'worker-src': ['self'],
					'base-uri': ['none'],
					'form-action': ['none']
				}
			}
		}),
		paraglideVitePlugin(compilerOptions)
	],
	build: {
		// The content security policy does not allow data: URLs.
		assetsInlineLimit: 0
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					// Files share one window, so parallel files would steal the focus from each other.
					fileParallelism: false,
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.spec.ts']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'node',
					environment: 'node',
					include: ['{src,tools,.claude/hooks}/**/*.spec.ts', 'tests/integration/**/*.spec.ts'],
					exclude: ['src/**/*.svelte.spec.ts']
				}
			}
		]
	}
});
