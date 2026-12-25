<script lang="ts">
	import type { Item, Statements } from '#lib/domain/test/question-bank.ts';
	import Button from '../atoms/Button.svelte';
	import ProgressBar from '../atoms/ProgressBar.svelte';
	import OptionGroup from '../molecules/OptionGroup.svelte';
	import Prompt from '../molecules/Prompt.svelte';

	interface Props {
		title: string;
		sectionName: string;
		progress: { value: number; max: number };
		item: Item;
		statements: Statements;
		answer: string | undefined;
		figureLabel: string;
		optionsLabel: string;
		optionLabel: (number: number) => string;
		backLabel: string;
		nextLabel: string;
		/** Shown beside the buttons, such as a warning about the end of the section. */
		hint?: string;
		canGoBack: boolean;
		onanswer: (optionId: string) => void;
		onback: () => void;
		onnext: () => void;
	}

	let {
		title,
		sectionName,
		progress,
		item,
		statements,
		answer,
		figureLabel,
		optionsLabel,
		optionLabel,
		backLabel,
		nextLabel,
		hint,
		canGoBack,
		onanswer,
		onback,
		onnext
	}: Props = $props();

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (answer !== undefined) onnext();
	}
</script>

<!-- In a form, Enter goes to the next question from any option. -->
<form class="space-y-5 sm:space-y-8" onsubmit={handleSubmit}>
	<div class="space-y-3">
		<div class="flex items-baseline justify-between gap-4">
			<h1 tabindex="-1" class="font-semibold outline-none">{title}</h1>
			<p class="text-sm text-muted">{sectionName}</p>
		</div>
		<ProgressBar label={title} {...progress} />
	</div>
	<div class="grid items-center gap-5 md:grid-cols-2 md:gap-10">
		<Prompt content={item.prompt} statement={statements[item.id]} {figureLabel} />
		<OptionGroup
			label={optionsLabel}
			{optionLabel}
			options={item.options}
			{statements}
			value={answer}
			onchange={onanswer}
		/>
	</div>
	<div class="flex flex-wrap items-center justify-end gap-3">
		{#if hint}<p class="mr-auto text-sm text-pretty text-muted">{hint}</p>{/if}
		<Button variant="secondary" disabled={!canGoBack} onclick={onback}>{backLabel}</Button>
		<Button type="submit" disabled={answer === undefined}>{nextLabel}</Button>
	</div>
</form>
