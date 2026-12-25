<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import SectionIntro from './SectionIntro.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/SectionIntro',
		component: SectionIntro,
		args: {
			progress: 'Section 2 of 4 · 15 questions',
			title: 'Series',
			description: 'Find the rule of the series.',
			advice: 'Every question needs an answer.',
			exampleTitle: 'Solved example',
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
			optionLabel: (number: number) => `Option ${number}`,
			startLabel: 'Start',
			onstart: () => undefined
		}
	});
</script>

<Story name="Default" />
