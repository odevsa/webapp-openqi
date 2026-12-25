<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Notice from '../atoms/Notice.svelte';
	import PageTemplate from './PageTemplate.svelte';

	const { Story } = defineMeta({ title: 'Templates/PageTemplate', component: PageTemplate });
</script>

<Story name="With notice" asChild>
	<PageTemplate skipLabel="Skip to content">
		{#snippet header()}<div class="border-b border-border p-4">Header</div>{/snippet}
		{#snippet notice()}<Notice tone="warning">Notice</Notice>{/snippet}
		Content
	</PageTemplate>
</Story>
