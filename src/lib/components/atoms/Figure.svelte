<script lang="ts">
	import type { Figure, FigureTone } from '#lib/domain/test/question-bank.ts';

	interface Props {
		figure: Figure;
		/** Neutral name. It must not describe the figure, which could give the answer away. */
		label?: string;
		/** Text drawn by the shapes of the "statement" type. */
		statement?: string;
	}

	let { figure, label, statement }: Props = $props();

	const fills: Record<FigureTone, string> = {
		foreground: 'fill-foreground',
		muted: 'fill-muted',
		border: 'fill-border',
		surface: 'fill-surface',
		primary: 'fill-primary'
	};
	const strokes: Record<FigureTone, string> = {
		foreground: 'stroke-foreground',
		muted: 'stroke-muted',
		border: 'stroke-control',
		surface: 'stroke-surface',
		primary: 'stroke-primary'
	};
</script>

<svg
	viewBox="0 0 {figure.width} {figure.height}"
	class="block size-full"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
>
	{#each figure.shapes as shape, index (index)}
		{#if shape.type === 'path'}
			<path
				d={shape.path}
				transform="translate({shape.x ?? 0} {shape.y ?? 0})"
				stroke-width="1.5"
				vector-effect="non-scaling-stroke"
				stroke-linejoin="round"
				stroke-dasharray={shape.dashed ? '6 6' : undefined}
				class={[
					shape.fill ? fills[shape.fill] : 'fill-none',
					shape.stroke ? strokes[shape.stroke] : 'stroke-none'
				]}
			/>
		{:else}
			<text
				x={shape.x}
				y={shape.y}
				font-size={shape.size}
				text-anchor="middle"
				dominant-baseline="central"
				class="fill-foreground"
			>
				{statement}
			</text>
		{/if}
	{/each}
</svg>
