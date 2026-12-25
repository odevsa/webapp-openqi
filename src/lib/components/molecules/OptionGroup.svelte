<script lang="ts">
	import type { Option, Statements } from '#lib/domain/test/question-bank.ts';
	import Figure from '../atoms/Figure.svelte';

	interface Props {
		label: string;
		/** Neutral name of an option that is a figure, by its number. */
		optionLabel: (number: number) => string;
		options: readonly Option[];
		statements: Statements;
		value: string | undefined;
		/** Shows the options without letting the person choose. */
		readonly?: boolean;
		onchange?: (optionId: string) => void;
	}

	let {
		label,
		optionLabel,
		options,
		statements,
		value,
		readonly = false,
		onchange
	}: Props = $props();

	const name = $props.id();

	const columns = $derived.by(() => {
		const type = options[0]?.content.type;
		if (type === 'statement') return 'grid-cols-1';
		if (type === 'text') return 'grid-cols-3';
		return options.length > 6 ? 'grid-cols-4' : 'grid-cols-3';
	});
</script>

<!-- Every option has the same structure, so nothing in the page tells the correct one. -->
<fieldset class={['grid gap-2 sm:gap-3', columns]} disabled={readonly}>
	<legend class="sr-only">{label}</legend>
	{#each options as { id, content }, index (id)}
		<label
			class={[
				'relative flex min-h-12 items-center rounded-control border border-control bg-surface transition-colors has-checked:border-primary has-checked:bg-highlight has-checked:inset-ring-1 has-checked:inset-ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
				content.type === 'figure' ? 'p-1.5' : 'px-4 py-3',
				content.type === 'text' && 'justify-center font-mono text-lg',
				!readonly && 'cursor-pointer hover:border-primary'
			]}
		>
			<input
				type="radio"
				{name}
				value={id}
				checked={id === value}
				aria-label={content.type === 'figure' ? optionLabel(index + 1) : undefined}
				class="absolute inset-0 appearance-none outline-none"
				onchange={() => onchange?.(id)}
			/>
			{#if content.type === 'figure'}
				<Figure figure={content.figure} statement={statements[id]} />
			{:else}
				<span>{content.type === 'text' ? content.text : statements[id]}</span>
			{/if}
		</label>
	{/each}
</fieldset>
