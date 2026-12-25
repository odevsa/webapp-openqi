<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		description?: string;
		/** Announces the panel at once, for errors. */
		urgent?: boolean;
		children?: Snippet;
	}

	let { title, description, urgent = false, children }: Props = $props();
</script>

<section
	role={urgent ? 'alert' : undefined}
	class="mx-auto max-w-xl space-y-5 rounded-panel border border-border bg-surface p-6 shadow-panel sm:p-8"
>
	<h1 tabindex="-1" class="text-2xl font-semibold text-balance outline-none">{title}</h1>
	{#if description}<p class="text-pretty text-muted">{description}</p>{/if}
	{#if children}<div class="flex flex-wrap gap-3">{@render children()}</div>{/if}
</section>
