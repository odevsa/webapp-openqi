<script lang="ts">
	interface Props {
		title: string;
		description: string;
		/** Texts ready to show, the closest person first. */
		people: readonly {
			name: string;
			iq: string;
			/** Whether the score comes from a test or is an estimate. */
			kind: string;
			scale: string;
			source: { label: string; url: string };
		}[];
	}

	let { title, description, people }: Props = $props();
</script>

<section class="space-y-4">
	<div class="max-w-3xl space-y-2">
		<h2 class="font-semibold">{title}</h2>
		<p class="text-pretty text-muted">{description}</p>
	</div>
	<ul class="grid gap-3 md:grid-cols-3">
		{#each people as { name, iq, kind, scale, source } (name)}
			<li class="flex flex-col gap-1 rounded-panel border border-border bg-surface p-4">
				<span class="font-medium">{name}</span>
				<span class="font-mono text-xl font-medium">{iq}</span>
				<span class="text-sm">{kind}</span>
				<span class="text-sm text-muted">{scale}</span>
				<a
					href={source.url}
					rel="external noreferrer"
					class="mt-auto pt-2 text-sm text-primary underline underline-offset-4 hover:text-primary-hover"
				>
					{source.label}
				</a>
			</li>
		{/each}
	</ul>
</section>
