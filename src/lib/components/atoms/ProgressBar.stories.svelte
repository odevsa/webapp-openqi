<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ProgressBar from './ProgressBar.svelte';

	const { Story } = defineMeta({
		title: 'Atoms/ProgressBar',
		component: ProgressBar,
		args: { label: 'Progress', value: 12, max: 60 }
	});
</script>

<Story name="Default" />
<Story name="Empty" args={{ value: 0 }} />
<Story name="Full" args={{ value: 60 }} />
