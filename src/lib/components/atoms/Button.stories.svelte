<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Button from './Button.svelte';
	import Icon from './Icon.svelte';

	const { Story } = defineMeta({ title: 'Atoms/Button', component: Button });
</script>

<Story name="Primary">Continue</Story>
<Story name="Secondary" args={{ variant: 'secondary' }}>Continue</Story>
<Story name="Ghost" args={{ variant: 'ghost' }}>Continue</Story>
<Story name="Icon" args={{ variant: 'ghost', iconLabel: 'Settings' }}>
	<Icon name="settings" />
</Story>
<Story name="Disabled" args={{ disabled: true }}>Continue</Story>
<Story name="Link" args={{ href: '#' }}>Continue</Story>
