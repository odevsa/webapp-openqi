<script lang="ts" generics="Locale extends string, Theme extends string">
	import Button from '../atoms/Button.svelte';
	import Select from '../atoms/Select.svelte';
	import Dialog from '../molecules/Dialog.svelte';

	interface Setting<Value extends string> {
		label: string;
		value: Value;
		options: readonly { value: Value; label: string }[];
		onchange: (value: Value) => void;
	}

	interface Props {
		title: string;
		closeLabel: string;
		open: boolean;
		onclose: () => void;
		language: Setting<Locale>;
		theme: Setting<Theme>;
		eraseLabel: string;
		/** Asks to erase the test data. The page confirms it first. */
		onerase: () => void;
	}

	let { title, closeLabel, open, onclose, language, theme, eraseLabel, onerase }: Props = $props();
</script>

<Dialog {title} {closeLabel} {open} {onclose}>
	<div class="space-y-5">
		<Select {...language} />
		<Select {...theme} />
		<div class="border-t border-border pt-5">
			<Button variant="secondary" onclick={onerase}>{eraseLabel}</Button>
		</div>
	</div>
</Dialog>
