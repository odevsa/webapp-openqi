<script lang="ts">
	import Notice from '#lib/components/atoms/Notice.svelte';
	import { m } from '#lib/paraglide/messages.js';
</script>

<svelte:head>
	<title>{m.app_name()}</title>
	<meta name="description" content={m.home_description()} />
</svelte:head>

<div class="max-w-2xl space-y-6">
	<h1 class="text-display text-balance">{m.home_title()}</h1>
	<p class="text-lg text-pretty text-muted">{m.home_description()}</p>
	<p class="text-muted">{m.home_privacy()}</p>
	<Notice>{m.home_status()}</Notice>
</div>
