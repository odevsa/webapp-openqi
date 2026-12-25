<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		tone?: 'info' | 'success' | 'warning' | 'danger';
	}

	let { children, tone = 'info' }: Props = $props();

	const tones = {
		info: 'border-l-primary',
		success: 'border-l-success',
		warning: 'border-l-warning',
		danger: 'border-l-danger'
	};
</script>

<p
	role="note"
	class={[
		'rounded-control border border-l-4 border-border bg-surface px-4 py-3 text-sm text-foreground',
		tones[tone]
	]}
>
	{@render children()}
</p>
