<script lang="ts" generics="Locale extends string, Theme extends string">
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
	}

	let { title, closeLabel, open, onclose, language, theme }: Props = $props();
</script>

<Dialog {title} {closeLabel} {open} {onclose}>
	<div class="space-y-5">
		<Select {...language} />
		<Select {...theme} />
	</div>
</Dialog>
