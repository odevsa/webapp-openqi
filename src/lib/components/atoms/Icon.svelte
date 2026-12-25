<script lang="ts">
	interface Props {
		name: keyof typeof paths;
	}

	const paths = {
		check: 'M5 12.5l4.5 4.5L19 7.5',
		chevron: 'M7 10l5 5 5-5',
		close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
		settings: 'M4 8h9M19 8h1M4 16h1M11 16h9M16 5.5v5M8 13.5v5'
	};

	let { name }: Props = $props();
</script>

<svg
	viewBox="0 0 24 24"
	class="size-5 shrink-0 fill-none stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]"
	aria-hidden="true"
>
	<path d={paths[name]} />
</svg>
