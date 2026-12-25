<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import LanguageLinks from './LanguageLinks.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/LanguageLinks',
		component: LanguageLinks,
		args: {
			label: 'Language',
			links: [
				{ locale: 'en', href: '#en', current: true },
				{ locale: 'pt-BR', href: '#pt-BR', current: false }
			]
		}
	});
</script>

<Story name="Default" />
