<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '../atoms/Button.svelte';
	import Icon from '../atoms/Icon.svelte';

	interface Props {
		title: string;
		closeLabel: string;
		open: boolean;
		onclose: () => void;
		children: Snippet;
	}

	let { title, closeLabel, open, onclose, children }: Props = $props();

	const id = $props.id();
	let dialog = $state<HTMLDialogElement>();

	$effect(() => {
		if (open) dialog?.showModal();
		else dialog?.close();
	});
</script>

<!-- A click on the element itself, and not on its content, is a click on the backdrop. -->
<dialog
	bind:this={dialog}
	aria-labelledby="{id}-title"
	class="m-auto w-[calc(100%-2rem)] max-w-sm rounded-panel border border-border bg-surface text-foreground shadow-panel transition-[opacity,translate] backdrop:bg-backdrop open:overflow-visible starting:open:translate-y-2 starting:open:opacity-0 short:open:overflow-y-auto"
	{onclose}
	onclick={(event) => event.target === dialog && onclose()}
>
	<div class="p-5 sm:p-6">
		<div class="-mt-2 -mr-2 mb-4 flex items-center justify-between gap-4">
			<h2 id="{id}-title" class="text-lg font-semibold">{title}</h2>
			<Button variant="ghost" iconLabel={closeLabel} onclick={onclose}>
				<Icon name="close" />
			</Button>
		</div>
		{@render children()}
	</div>
</dialog>
