<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Select from './Select.svelte';

	const options = [
		{ value: 'a', label: 'Option A' },
		{ value: 'b', label: 'Option B' },
		{ value: 'c', label: 'An option with a very long label that does not fit in the field' }
	];

	const { Story } = defineMeta({
		title: 'Atoms/Select',
		component: Select<string>,
		args: { label: 'Label', options, value: 'b', onchange: () => undefined }
	});
</script>

<Story name="Default" />
<Story name="Long label" args={{ value: 'c' }} />
