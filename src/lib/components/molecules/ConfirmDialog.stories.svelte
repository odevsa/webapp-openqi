<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ConfirmDialog from './ConfirmDialog.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/ConfirmDialog',
		component: ConfirmDialog,
		args: {
			title: 'Start over?',
			description: 'The answers will be erased.',
			confirmLabel: 'Start over',
			cancelLabel: 'Cancel',
			open: true,
			onconfirm: () => undefined,
			oncancel: () => undefined
		}
	});
</script>

<Story name="Open" />
