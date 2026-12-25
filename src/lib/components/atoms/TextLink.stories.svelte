<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TextLink from './TextLink.svelte';

	const { Story } = defineMeta({
		title: 'Atoms/TextLink',
		component: TextLink,
		args: { href: '#section' }
	});
</script>

<Story name="Internal">Section of the page</Story>
<Story name="External" args={{ href: 'https://example.com', external: true }}>Another site</Story>
