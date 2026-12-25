<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Notice from './Notice.svelte';

	const { Story } = defineMeta({ title: 'Atoms/Notice', component: Notice });
</script>

<Story name="Info">Something worth knowing.</Story>
<Story name="Success" args={{ tone: 'success' }}>It worked.</Story>
<Story name="Warning" args={{ tone: 'warning' }}>Read this first.</Story>
<Story name="Danger" args={{ tone: 'danger' }}>It failed.</Story>
