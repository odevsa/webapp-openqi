<script lang="ts">
	import Button from '../atoms/Button.svelte';
	import Dialog from './Dialog.svelte';

	interface Props {
		title: string;
		description: string;
		confirmLabel: string;
		cancelLabel: string;
		open: boolean;
		onconfirm: () => void;
		oncancel: () => void;
	}

	let { title, description, confirmLabel, cancelLabel, open, onconfirm, oncancel }: Props =
		$props();
</script>

<Dialog {title} closeLabel={cancelLabel} {open} onclose={oncancel}>
	<p class="text-pretty text-muted">{description}</p>
	<div class="mt-6 flex flex-wrap justify-end gap-3">
		<Button variant="secondary" onclick={oncancel}>{cancelLabel}</Button>
		<Button onclick={onconfirm}>{confirmLabel}</Button>
	</div>
</Dialog>
