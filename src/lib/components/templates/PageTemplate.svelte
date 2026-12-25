<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		header: Snippet;
		children: Snippet;
		skipLabel: string;
		/** Message about the whole app, above the content of every page. */
		notice?: Snippet;
	}

	let { header, children, skipLabel, notice }: Props = $props();
</script>

<a
	href="#content"
	class="sr-only rounded-control bg-primary px-4 py-3 text-on-primary focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
>
	{skipLabel}
</a>
<div class="flex min-h-dvh flex-col">
	<header>
		{@render header()}
		{#if notice}
			<div class="mx-auto max-w-5xl px-4 pt-4 sm:px-6">{@render notice()}</div>
		{/if}
	</header>
	<main
		id="content"
		tabindex="-1"
		class="mx-auto w-full max-w-5xl grow px-4 py-10 outline-none sm:px-6 sm:py-20"
	>
		{@render children()}
	</main>
</div>
