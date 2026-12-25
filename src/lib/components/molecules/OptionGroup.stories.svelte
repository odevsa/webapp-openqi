<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { Content } from '#lib/domain/test/question-bank.ts';
	import OptionGroup from './OptionGroup.svelte';

	const figure: Content = {
		type: 'figure',
		figure: {
			width: 100,
			height: 100,
			shapes: [{ type: 'path', path: 'M25 25h50v50h-50z', fill: 'foreground' }]
		}
	};
	const ids = ['1', '2', '3', '4', '5', '6'];

	const { Story } = defineMeta({
		title: 'Molecules/OptionGroup',
		component: OptionGroup,
		args: {
			label: 'Options',
			optionLabel: (number: number) => `Option ${number}`,
			statements: Object.fromEntries(ids.map((id) => [id, `Statement of option ${id}`])),
			value: '2',
			options: ids.map((id) => ({ id, content: figure }))
		}
	});
</script>

<Story name="Figures" />
<Story
	name="Text"
	args={{ options: ids.map((id) => ({ id, content: { type: 'text', text: id } })) }}
/>
<Story
	name="Statements"
	args={{ options: ids.map((id) => ({ id, content: { type: 'statement' } })) }}
/>
<Story name="Read only" args={{ readonly: true }} />
