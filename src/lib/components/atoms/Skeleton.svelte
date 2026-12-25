<script lang="ts">
	interface Props {
		/** Read by screen readers while the content loads. */
		label: string;
	}

	let { label }: Props = $props();
</script>

<div role="status" class="animate-pulse space-y-6">
	<span class="sr-only">{label}</span>
	<div class="h-6 w-48 rounded-control bg-border"></div>
	<div class="grid gap-6 sm:grid-cols-2">
		<div class="aspect-square max-h-80 w-full rounded-panel bg-border"></div>
		<div class="grid grid-cols-2 gap-3">
			{#each { length: 4 }, index (index)}
				<div class="min-h-20 rounded-control bg-border"></div>
			{/each}
		</div>
	</div>
</div>
