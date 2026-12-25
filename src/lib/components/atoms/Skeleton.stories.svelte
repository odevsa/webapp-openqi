<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Skeleton from './Skeleton.svelte';

	const { Story } = defineMeta({
		title: 'Atoms/Skeleton',
		component: Skeleton,
		args: { label: 'Loading' }
	});
</script>

<Story name="Default" />
