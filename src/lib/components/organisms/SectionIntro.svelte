<script lang="ts">
	import type { Example, Statements } from '#lib/domain/test/question-bank.ts';
	import Button from '../atoms/Button.svelte';
	import SolvedExample from '../molecules/SolvedExample.svelte';

	interface Props {
		/** Position of the section in the test and its size. */
		progress: string;
		title: string;
		description: string;
		advice: string;
		exampleTitle: string;
		example: Example;
		explanation: string;
		statements: Statements;
		figureLabel: string;
		optionsLabel: string;
		optionLabel: (number: number) => string;
		startLabel: string;
		onstart: () => void;
	}

	let {
		progress,
		title,
		description,
		advice,
		exampleTitle,
		example,
		explanation,
		statements,
		figureLabel,
		optionsLabel,
		optionLabel,
		startLabel,
		onstart
	}: Props = $props();
</script>

<div class="grid items-start gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
	<div class="space-y-4">
		<p class="font-mono text-sm text-muted">{progress}</p>
		<h1 tabindex="-1" class="text-3xl font-semibold text-balance outline-none sm:text-4xl">
			{title}
		</h1>
		<p class="text-lg text-pretty">{description}</p>
		<p class="text-pretty text-muted">{advice}</p>
		<div class="pt-2"><Button onclick={onstart}>{startLabel}</Button></div>
	</div>
	<SolvedExample
		title={exampleTitle}
		{example}
		{explanation}
		{statements}
		{figureLabel}
		{optionsLabel}
		{optionLabel}
	/>
</div>
