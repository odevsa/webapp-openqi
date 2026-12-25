<script lang="ts">
	import Figure from '#lib/components/atoms/Figure.svelte';
	import type { SourceContent } from '../source-item.ts';
	import type { BlindItem } from './blind-item.ts';
	import { letterOf } from './letter-of.ts';

	interface Props {
		items: BlindItem[];
	}

	let { items }: Props = $props();

	/** The sizes of the app on a wide screen and on a phone of 320 pixels. */
	const views = [
		{ theme: 'light', width: 'w-[36rem]', prompt: 'max-w-sm' },
		{ theme: 'dark', width: 'w-80', prompt: 'max-w-64' }
	];
</script>

{#snippet view({ content, statement }: SourceContent)}
	{#if content.type === 'figure'}
		<Figure figure={content.figure} statement={statement?.['pt-BR']} />
	{:else if content.type === 'text'}
		<p class="text-center font-mono text-2xl text-balance whitespace-pre-wrap">{content.text}</p>
	{:else}
		<p class="whitespace-pre-line">{statement?.['pt-BR']}</p>
		<p lang="en" class="whitespace-pre-line text-muted">{statement?.en}</p>
	{/if}
{/snippet}

{#each items as { code, prompt, options } (code)}
	<article id="item-{code}" class="flex w-fit items-start">
		{#each views as { theme, width, prompt: promptWidth } (theme)}
			<div data-theme={theme} class={['space-y-5 bg-background px-4 py-5 text-foreground', width]}>
				<div class={['mx-auto', prompt.content.type === 'figure' && promptWidth]}>
					{@render view(prompt)}
				</div>
				<ol class={['grid gap-2', options[0]?.content.type === 'statement' ? '' : 'grid-cols-4']}>
					{#each options as option, index (index)}
						<li class="rounded-control border border-control bg-surface p-1.5">
							<div class={[option.content.type === 'figure' && 'aspect-square']}>
								{@render view(option)}
							</div>
							<strong class="block border-t border-border pt-1 text-center text-xs">
								Opção {letterOf(index)}
							</strong>
						</li>
					{/each}
				</ol>
			</div>
		{/each}
	</article>
{/each}
