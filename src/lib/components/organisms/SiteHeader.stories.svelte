<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Button from '../atoms/Button.svelte';
	import logo from '#lib/assets/logo.svg';
	import SiteHeader from './SiteHeader.svelte';

	const { Story } = defineMeta({ title: 'Organisms/SiteHeader', component: SiteHeader });
</script>

<Story name="Default" asChild>
	<SiteHeader name="Name" {logo} homeHref="#">
		{#snippet controls()}<Button variant="secondary">Control</Button>{/snippet}
	</SiteHeader>
</Story>
