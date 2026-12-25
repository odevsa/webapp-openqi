<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import logo from '#lib/assets/logo.svg';
	import ResultCard from './ResultCard.svelte';

	const content = {
		appName: 'Name',
		logo,
		title: 'Estimated IQ',
		score: '106',
		sentence: 'Above about 65% of people.',
		intervalText: '95% interval: 98 to 114',
		disclaimer: 'Only for curiosity. Not a diagnosis.',
		domain: 'example.com',
		iq: 106,
		interval: { lower: 98, upper: 114 },
		curveDescription: 'Score of 106'
	};

	const { Story } = defineMeta({
		title: 'Organisms/ResultCard',
		component: ResultCard,
		args: { content, onrender: () => undefined, onerror: () => undefined }
	});
</script>

<Story name="Default" />
<Story
	name="Highest"
	args={{
		content: { ...content, score: '145 or more', iq: 145, interval: { lower: 136, upper: 145 } }
	}}
/>
<Story
	name="Warning"
	args={{ content: { ...content, warning: 'This result comes from fictitious questions.' } }}
/>
