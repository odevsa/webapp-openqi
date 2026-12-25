<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		variant?: 'primary' | 'secondary';
		/** Renders a link with the look of a button. */
		href?: string;
		disabled?: boolean;
		onclick?: () => void;
	}

	let { children, variant = 'primary', href, disabled = false, onclick }: Props = $props();

	const variants = {
		primary:
			'border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover',
		secondary: 'border-control bg-surface text-foreground hover:border-primary hover:text-primary'
	};

	const classes = $derived([
		'inline-flex min-h-11 items-center justify-center rounded-control border px-5 py-2.5 font-medium transition-colors',
		disabled ? 'cursor-not-allowed border-border bg-background text-muted' : variants[variant]
	]);
</script>

{#if href && !disabled}
	<a {href} class={classes} {onclick}>{@render children()}</a>
{:else}
	<button type="button" class={classes} {disabled} {onclick}>{@render children()}</button>
{/if}
