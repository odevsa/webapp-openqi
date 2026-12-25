<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import SolvedExample from './SolvedExample.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/SolvedExample',
		component: SolvedExample,
		args: {
			title: 'Solved example',
			example: {
				id: 'e',
				section: 'series',
				prompt: { type: 'text', text: '1   2   3   ?' },
				options: ['3', '4', '5'].map((text) => ({
					id: text,
					content: { type: 'text' as const, text }
				})),
				solutionId: '4'
			},
			explanation: 'Each number adds 1.',
			statements: {},
			figureLabel: 'Figure',
			optionsLabel: 'Options',
			optionLabel: (number: number) => `Option ${number}`
		}
	});
</script>

<Story name="Default" />
<Story name="With description" args={{ description: '15 questions in the test.' }} />
