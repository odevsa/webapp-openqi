<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import NormalCurve from './NormalCurve.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/NormalCurve',
		component: NormalCurve,
		args: { iq: 106, interval: { lower: 98, upper: 114 }, description: 'Score of 106' }
	});
</script>

<Story name="Default" />
<Story name="Lowest" args={{ iq: 55, interval: { lower: 55, upper: 61 } }} />
<Story name="Highest" args={{ iq: 145, interval: { lower: 136, upper: 145 } }} />
