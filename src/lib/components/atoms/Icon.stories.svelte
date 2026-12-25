<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Icon from './Icon.svelte';

	const { Story } = defineMeta({ title: 'Atoms/Icon', component: Icon });
</script>

<Story name="Check" args={{ name: 'check' }} />
<Story name="Chevron" args={{ name: 'chevron' }} />
<Story name="Close" args={{ name: 'close' }} />
<Story name="Settings" args={{ name: 'settings' }} />
