<script lang="ts">
	import {
		cardSize,
		drawResultCard,
		loadCardAssets,
		type ResultCardContent
	} from './draw-result-card.ts';

	interface Props {
		content: ResultCardContent;
		/** Receives the card as a PNG. */
		onrender: (image: Blob) => void;
		onerror: () => void;
	}

	let { content, onrender, onerror }: Props = $props();

	let canvas: HTMLCanvasElement;

	const description = $derived(
		[
			content.appName,
			content.warning,
			`${content.title}: ${content.score}`,
			content.sentence,
			content.intervalText,
			content.curveDescription,
			content.disclaimer,
			content.domain
		]
			.filter((text) => text !== undefined)
			.map((text) => text.replace(/\.$/, ''))
			.join('. ')
	);

	$effect(() => {
		const current = content;
		let isStale = false;

		async function render() {
			try {
				const logo = await loadCardAssets(canvas, current);
				if (isStale) return;
				drawResultCard(canvas, logo, current);
				canvas.toBlob((image) => {
					if (isStale) return;
					if (image) onrender(image);
					else onerror();
				}, 'image/png');
			} catch {
				if (!isStale) onerror();
			}
		}

		void render();
		return () => {
			isStale = true;
		};
	});
</script>

<div role="img" aria-label={description}>
	<canvas
		bind:this={canvas}
		width={cardSize}
		height={cardSize}
		class="block aspect-square w-full rounded-control"
	></canvas>
</div>
