<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import QuestionPanel from './QuestionPanel.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/QuestionPanel',
		component: QuestionPanel,
		args: {
			title: 'Question 21 of 60',
			sectionName: 'Series',
			progress: { value: 20, max: 60 },
			item: {
				id: 'i',
				prompt: { type: 'text', text: '3   6   12   ?' },
				options: ['15', '18', '24', '21', '30', '12'].map((text) => ({
					id: text,
					content: { type: 'text' as const, text }
				}))
			},
			statements: {},
			answer: '24',
			figureLabel: 'Figure',
			optionsLabel: 'Options',
			optionLabel: (number: number) => `Option ${number}`,
			backLabel: 'Back',
			nextLabel: 'Next',
			canGoBack: true,
			onanswer: () => undefined,
			onback: () => undefined,
			onnext: () => undefined
		}
	});
</script>

<Story name="Answered" />
<Story name="Not answered" args={{ answer: undefined, canGoBack: false }} />
<Story name="End of section" args={{ hint: 'You cannot change it later.', nextLabel: 'Finish' }} />
