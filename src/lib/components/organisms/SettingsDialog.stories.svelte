<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import SettingsDialog from './SettingsDialog.svelte';

	const setting = (label: string, names: string[]) => ({
		label,
		value: 'auto',
		options: ['Automatic', ...names].map((name, index) => ({
			value: index === 0 ? 'auto' : name,
			label: name
		})),
		onchange: () => undefined
	});

	const { Story } = defineMeta({
		title: 'Organisms/SettingsDialog',
		component: SettingsDialog<string, string>,
		args: {
			title: 'Settings',
			closeLabel: 'Close',
			open: true,
			onclose: () => undefined,
			language: setting('Language', ['English', 'Português']),
			theme: setting('Theme', ['Light', 'Dark']),
			eraseLabel: 'Erase test data',
			onerase: () => undefined
		}
	});
</script>

<Story name="Open" />
