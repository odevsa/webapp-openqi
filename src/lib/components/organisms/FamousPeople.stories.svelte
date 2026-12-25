<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import FamousPeople from './FamousPeople.svelte';

	const person = (name: string, iq: string, kind: string) => ({
		name,
		iq,
		kind,
		scale: 'School test, scale not stated',
		source: { label: 'Source: Example Book (1926)', url: 'https://example.com' }
	});

	const { Story } = defineMeta({
		title: 'Organisms/FamousPeople',
		component: FamousPeople,
		args: {
			title: 'Well-known people with a similar score',
			description: 'This is only for curiosity.',
			people: [
				person('First Person', 'IQ 119', 'Reported test'),
				person('Second Person', 'IQ 120', 'Self-reported'),
				person('Person with a Much Longer Name', 'IQ 125', 'Historical estimate')
			]
		}
	});
</script>

<Story name="Default" />
<Story name="One person" args={{ people: [person('First Person', 'IQ 119', 'Reported test')] }} />
