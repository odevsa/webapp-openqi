<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		variant?: 'primary' | 'secondary' | 'ghost';
		/** Accessible name of a square button that shows only an icon. */
		iconLabel?: string;
		/** Renders a link with the look of a button. */
		href?: string;
		disabled?: boolean;
		type?: 'button' | 'submit';
		onclick?: () => void;
	}

	let {
		children,
		variant = 'primary',
		iconLabel,
		href,
		disabled = false,
		type = 'button',
		onclick
	}: Props = $props();

	const variants = {
		primary:
			'border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover',
		secondary: 'border-control bg-surface text-foreground hover:border-primary hover:text-primary',
		ghost: 'border-transparent text-foreground hover:bg-highlight hover:text-primary'
	};

	const classes = $derived([
		'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border font-medium transition-colors',
		iconLabel ? 'w-11' : 'px-5 py-2.5',
		disabled ? 'cursor-not-allowed border-border bg-background text-muted' : variants[variant]
	]);
</script>

{#if href && !disabled}
	<a {href} class={classes} aria-label={iconLabel} {onclick}>{@render children()}</a>
{:else}
	<button {type} class={classes} aria-label={iconLabel} {disabled} {onclick}>
		{@render children()}
	</button>
{/if}
