<script lang="ts">
	import { normalDensity } from '#lib/domain/scoring/normal.ts';
	import { displayedIqRange } from '#lib/domain/scoring/score-display.ts';
	import { iqMean, iqStandardDeviation } from '#lib/domain/scoring/score.ts';

	interface Props {
		iq: number;
		interval: { lower: number; upper: number };
		/** Text with the same information as the drawing. */
		description: string;
	}

	let { iq, interval, description }: Props = $props();

	const id = $props.id();
	const { minimum, maximum } = displayedIqRange;
	const width = 320;
	const margin = 16;
	const top = 34;
	const baseline = 160;

	const xOf = (value: number) =>
		margin + ((value - minimum) / (maximum - minimum)) * (width - 2 * margin);
	const yOf = (value: number) => {
		const density = normalDensity((value - iqMean) / iqStandardDeviation) / normalDensity(0);
		return baseline - density * (baseline - top);
	};

	const values = Array.from({ length: maximum - minimum + 1 }, (_, index) => minimum + index);
	const marks = Array.from(
		{ length: (maximum - minimum) / iqStandardDeviation + 1 },
		(_, index) => minimum + index * iqStandardDeviation
	);
	const lineThrough = (points: number[]) =>
		points.map((value) => `${xOf(value).toFixed(2)} ${yOf(value).toFixed(2)}`).join('L');
	const curve = `M${lineThrough(values)}`;
	const area = $derived(
		`M${xOf(minimum)} ${baseline}L${lineThrough([...values.filter((value) => value < iq), iq])}L${xOf(iq)} ${baseline}Z`
	);
	// The label stays inside the drawing when the score is at one of the ends.
	const labelX = $derived(Math.min(Math.max(xOf(iq), margin + 6), width - margin - 6));
</script>

<svg viewBox="0 0 {width} 188" class="block w-full" role="img" aria-labelledby="{id}-description">
	<title id="{id}-description">{description}</title>
	<rect
		data-part="interval"
		x={xOf(interval.lower)}
		y={top - 6}
		width={xOf(interval.upper) - xOf(interval.lower)}
		height={baseline - top + 6}
		class="fill-highlight"
	/>
	<path data-part="area" d={area} class="curve-area fill-primary/25" />
	<path d={curve} pathLength="1" class="curve-line fill-none stroke-foreground stroke-[1.5]" />
	<path d="M{margin} {baseline}H{width - margin}" class="stroke-control" />
	{#each marks as mark (mark)}
		<path d="M{xOf(mark)} {baseline}v5" class="stroke-control" />
		<text
			x={xOf(mark)}
			y={baseline + 19}
			text-anchor="middle"
			class="fill-muted font-mono text-[11px]"
		>
			{mark}
		</text>
	{/each}
	<path
		data-part="score"
		d="M{xOf(iq)} {top - 10}V{baseline}"
		class="stroke-primary stroke-2 [stroke-linecap:round]"
	/>
	<text
		x={labelX}
		y={top - 16}
		text-anchor="middle"
		class="fill-primary font-mono text-[14px] font-semibold"
	>
		{iq}
	</text>
</svg>

<style>
	.curve-line {
		stroke-dasharray: 1;
		animation: draw 900ms var(--ease-standard) both;
	}

	.curve-area {
		animation: appear 500ms 500ms var(--ease-standard) both;
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
