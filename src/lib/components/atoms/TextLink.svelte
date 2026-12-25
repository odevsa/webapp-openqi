<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		href: string;
		/** Goes to another site, which must not know where the person came from. */
		external?: boolean;
	}

	let { children, href, external = false }: Props = $props();
</script>

<a
	{href}
	rel={external ? 'external noreferrer' : undefined}
	class="text-primary underline underline-offset-4 hover:text-primary-hover"
>
	{@render children()}
</a>
