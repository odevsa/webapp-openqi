<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Button from '../atoms/Button.svelte';
	import MessagePanel from './MessagePanel.svelte';

	const { Story } = defineMeta({ title: 'Molecules/MessagePanel', component: MessagePanel });
</script>

<Story name="With action" asChild>
	<MessagePanel title="Title" description="What happened and what to do.">
		<Button>Try again</Button>
	</MessagePanel>
</Story>
<Story name="Only title" args={{ title: 'Working on it' }} />
