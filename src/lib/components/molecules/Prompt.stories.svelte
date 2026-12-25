<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Prompt from './Prompt.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/Prompt',
		component: Prompt,
		args: {
			figureLabel: 'Figure',
			statement: 'Every blim is a tarvo.',
			content: { type: 'statement' }
		}
	});
</script>

<Story name="Statement" />
<Story name="Text" args={{ content: { type: 'text', text: '2   4   6   8   ?' } }} />
<Story
	name="Figure"
	args={{
		content: {
			type: 'figure',
			figure: {
				width: 100,
				height: 100,
				shapes: [{ type: 'path', path: 'M25 25h50v50h-50z', fill: 'foreground' }]
			}
		}
	}}
/>
