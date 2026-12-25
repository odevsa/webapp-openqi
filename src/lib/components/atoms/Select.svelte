<script lang="ts" generics="Value extends string">
	import Icon from './Icon.svelte';

	interface Props {
		label: string;
		options: readonly { value: Value; label: string }[];
		value: Value;
		onchange: (value: Value) => void;
	}

	let { label, options, value, onchange }: Props = $props();

	const id = $props.id();
	const typeaheadDelay = 500;

	let open = $state(false);
	let activeIndex = $state(0);
	let list = $state<HTMLElement>();
	let typed = '';
	let lastTypedAt = 0;

	const selectedIndex = $derived(options.findIndex((option) => option.value === value));

	// The field and its options share these classes, so the list lines up with the field.
	const row = 'flex min-h-11 w-full items-center justify-between gap-3 px-3.5 text-left';
	const box = 'rounded-control border bg-surface text-foreground';

	function show() {
		activeIndex = Math.max(selectedIndex, 0);
		open = true;
	}

	function select(index: number) {
		open = false;
		const option = options[index];
		if (option && option.value !== value) onchange(option.value);
	}

	function moveTo(index: number) {
		if (!open) show();
		else activeIndex = Math.min(Math.max(index, 0), options.length - 1);
	}

	function typeahead(key: string, now: number) {
		typed = now - lastTypedAt > typeaheadDelay ? key : typed + key;
		lastTypedAt = now;
		const match = options.findIndex((option) =>
			option.label.toLocaleLowerCase().startsWith(typed.toLocaleLowerCase())
		);
		if (!open) show();
		if (match !== -1) activeIndex = match;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key === 'Tab') {
			if (open) select(activeIndex);
			return;
		}
		if (event.key === 'Escape' && !open) return;

		if (event.key === 'ArrowDown') moveTo(activeIndex + 1);
		else if (event.key === 'ArrowUp') moveTo(activeIndex - 1);
		else if (event.key === 'Home') moveTo(0);
		else if (event.key === 'End') moveTo(options.length - 1);
		else if (event.key === 'Escape') open = false;
		else if (event.key === 'Enter' || event.key === ' ') {
			if (open) select(activeIndex);
			else show();
		} else if (event.key.length === 1) typeahead(event.key, event.timeStamp);
		else return;
		event.preventDefault();
	}

	$effect(() => {
		if (open) list?.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
	});
</script>

<div class="space-y-1.5">
	<div id="{id}-label" class="text-sm font-medium">{label}</div>
	<div class="relative">
		<button
			type="button"
			role="combobox"
			aria-haspopup="listbox"
			aria-labelledby="{id}-label"
			aria-controls="{id}-list"
			aria-expanded={open}
			aria-activedescendant={open ? `${id}-${activeIndex}` : undefined}
			class={[
				row,
				box,
				'transition-colors hover:border-primary',
				open ? 'border-primary' : 'border-control'
			]}
			onclick={() => (open ? (open = false) : show())}
			onkeydown={handleKeydown}
			onblur={() => (open = false)}
		>
			<span class="truncate">{options[selectedIndex]?.label}</span>
			<span class={['text-muted transition-transform', open && 'rotate-180']}>
				<Icon name="chevron" />
			</span>
		</button>
		<ul
			bind:this={list}
			id="{id}-list"
			role="listbox"
			aria-labelledby="{id}-label"
			hidden={!open}
			class={[
				box,
				'absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-y-auto border-primary shadow-panel'
			]}
		>
			{#each options as option, index (option.value)}
				<!-- The field keeps the focus and handles the keyboard for the options. -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<li
					id="{id}-{index}"
					role="option"
					aria-selected={index === selectedIndex}
					class={[
						row,
						'cursor-default',
						index === activeIndex && 'bg-highlight',
						index === selectedIndex && 'font-medium text-primary'
					]}
					onpointerdown={(event) => event.preventDefault()}
					onpointermove={() => (activeIndex = index)}
					onclick={() => select(index)}
				>
					<span class="truncate">{option.label}</span>
					{#if index === selectedIndex}<Icon name="check" />{/if}
				</li>
			{/each}
		</ul>
	</div>
</div>
