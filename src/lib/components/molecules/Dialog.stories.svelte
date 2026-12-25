<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Dialog from './Dialog.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/Dialog',
		component: Dialog,
		args: { title: 'Title', closeLabel: 'Close', open: true, onclose: () => undefined }
	});
</script>

<Story name="Open">Content of the dialog.</Story>
