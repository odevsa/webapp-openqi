<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/atoms/Button.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { pageUrl } from './navigation.ts';

	const title = $derived(
		page.status === 404 ? m.error_not_found_title() : m.error_unexpected_title()
	);
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<div class="max-w-2xl space-y-6">
	<h1 class="text-display text-balance">{title}</h1>
	<p class="text-lg text-muted">{m.error_description()}</p>
	<Button href={pageUrl('/', false)}>{m.error_back_home()}</Button>
</div>
