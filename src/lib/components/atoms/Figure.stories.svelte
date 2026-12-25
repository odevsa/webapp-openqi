<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { Figure as FigureData } from '#lib/domain/test/question-bank.ts';
	import Figure from './Figure.svelte';

	const figure: FigureData = {
		width: 100,
		height: 100,
		shapes: [
			{ type: 'path', path: 'M10 10h40v40h-40z', fill: 'foreground' },
			{
				type: 'path',
				path: 'M10 10h40v40h-40z',
				x: 40,
				y: 0,
				fill: 'border',
				stroke: 'foreground'
			},
			{ type: 'path', path: 'M10 10h80v80h-80z', stroke: 'primary', dashed: true },
			{ type: 'statement', x: 50, y: 70, size: 12 }
		]
	};

	const { Story } = defineMeta({ title: 'Atoms/Figure', component: Figure, args: { figure } });
</script>

<Story name="Default" asChild>
	<div class="w-60"><Figure {figure} label="Figure" statement="Text" /></div>
</Story>
