<script lang="ts">
	import type { Content } from '#lib/domain/test/question-bank.ts';
	import Figure from '../atoms/Figure.svelte';

	interface Props {
		content: Content;
		statement: string | undefined;
		figureLabel: string;
	}

	let { content, statement, figureLabel }: Props = $props();
</script>

{#if content.type === 'figure'}
	<div class="mx-auto w-full max-w-64 sm:max-w-sm">
		<Figure figure={content.figure} label={figureLabel} {statement} />
	</div>
{:else if content.type === 'text'}
	<p class="py-4 text-center font-mono text-2xl text-balance whitespace-pre-wrap sm:text-3xl">
		{content.text}
	</p>
{:else}
	<p class="text-lg text-pretty whitespace-pre-line">{statement}</p>
{/if}
