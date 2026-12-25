<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Select from './Select.svelte';

	const options = [
		{ value: 'a', label: 'Option A' },
		{ value: 'b', label: 'Option B' }
	];

	const { Story } = defineMeta({
		title: 'Atoms/Select',
		component: Select<string>,
		args: { label: 'Label', options, value: 'b', onchange: () => undefined }
	});
</script>

<Story name="Default" />
<Story name="Compact" args={{ compact: true }} />
<Story name="Unknown value" args={{ value: undefined }} />
