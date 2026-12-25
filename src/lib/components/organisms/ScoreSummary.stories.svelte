<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Button from '../atoms/Button.svelte';
	import ScoreSummary from './ScoreSummary.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/ScoreSummary',
		component: ScoreSummary,
		args: {
			title: 'Estimated IQ',
			score: '106',
			sentence: 'Above about 65% of people.',
			details: [
				{ label: '95% interval', value: '98 to 114' },
				{ label: 'Percentile', value: '64.9' }
			]
		}
	});
</script>

<Story name="Default" />
<Story name="Limit" args={{ score: '145 or more' }} />
<Story name="Actions">
	{#snippet template(args)}
		<ScoreSummary {...args}>
			{#snippet actions()}<Button>Share</Button>{/snippet}
		</ScoreSummary>
	{/snippet}
</Story>
