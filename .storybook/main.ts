import type { StorybookConfig } from '@storybook/sveltekit';

const config: StorybookConfig = {
	framework: '@storybook/sveltekit',
	stories: ['../src/lib/components/**/*.stories.svelte'],
	addons: ['@storybook/addon-a11y'],
	core: { disableTelemetry: true }
};

export default config;
