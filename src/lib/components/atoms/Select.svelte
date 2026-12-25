<script lang="ts" generics="Value extends string">
	interface Props {
		label: string;
		options: readonly { value: Value; label: string }[];
		/** Undefined while the current value is not known. */
		value: Value | undefined;
		onchange: (value: Value) => void;
		/** Shows the label only to screen readers on small screens. */
		compact?: boolean;
	}

	let { label, options, value, onchange, compact = false }: Props = $props();

	function handleChange(event: Event & { currentTarget: HTMLSelectElement }) {
		const selected = options[event.currentTarget.selectedIndex];
		if (selected) onchange(selected.value);
	}
</script>

<label class="inline-flex items-center gap-2 text-sm">
	<span class={['text-muted', compact && 'max-sm:sr-only']}>{label}</span>
	<select
		class={[
			'min-h-11 rounded-control border border-control bg-surface px-2.5 text-foreground transition-colors hover:border-primary',
			value === undefined && 'invisible'
		]}
		{value}
		onchange={handleChange}
	>
		{#each options as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>
</label>
