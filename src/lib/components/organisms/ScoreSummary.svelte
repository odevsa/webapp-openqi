<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		/** The score, already with its limit, such as "145 or more". */
		score: string;
		sentence: string;
		details: readonly { label: string; value: string }[];
		/** What can be done with the score, such as sharing it. */
		actions?: Snippet;
	}

	let { title, score, sentence, details, actions }: Props = $props();
</script>

<div class="space-y-6">
	<div class="space-y-2">
		<h1 tabindex="-1" class="text-lg font-medium text-muted outline-none">{title}</h1>
		<p class="font-mono text-6xl font-semibold tracking-tight text-balance sm:text-7xl">{score}</p>
		<p class="text-lg text-pretty">{sentence}</p>
	</div>
	<dl class="flex flex-wrap gap-x-10 gap-y-4 border-t border-border pt-5">
		{#each details as { label, value } (label)}
			<div>
				<dt class="text-sm text-muted">{label}</dt>
				<dd class="font-mono text-xl font-medium">{value}</dd>
			</div>
		{/each}
	</dl>
	{@render actions?.()}
</div>
