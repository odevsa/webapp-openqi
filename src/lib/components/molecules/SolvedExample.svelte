<script lang="ts">
	import type { Example, Statements } from '#lib/domain/test/question-bank.ts';
	import OptionGroup from './OptionGroup.svelte';
	import Prompt from './Prompt.svelte';

	interface Props {
		title: string;
		/** Text above the example. */
		description?: string;
		example: Example;
		explanation: string;
		statements: Statements;
		figureLabel: string;
		optionsLabel: string;
		optionLabel: (number: number) => string;
		/** Level of the title in the page. */
		headingLevel?: 2 | 3;
	}

	let {
		title,
		description,
		example,
		explanation,
		statements,
		figureLabel,
		optionsLabel,
		optionLabel,
		headingLevel = 2
	}: Props = $props();
</script>

<section class="space-y-4 rounded-panel border border-border bg-surface p-4 sm:p-6">
	<svelte:element this={`h${headingLevel}`} class="font-semibold">{title}</svelte:element>
	{#if description}<p class="text-sm text-pretty text-muted">{description}</p>{/if}
	<div class="mx-auto max-w-64">
		<Prompt content={example.prompt} statement={statements[example.id]} {figureLabel} />
	</div>
	<OptionGroup
		label={optionsLabel}
		{optionLabel}
		options={example.options}
		{statements}
		value={example.solutionId}
		readonly
	/>
	<p class="text-pretty">{explanation}</p>
</section>
