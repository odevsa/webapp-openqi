<script lang="ts">
	interface Props {
		label: string;
		value: number;
		max: number;
	}

	let { label, value, max }: Props = $props();
</script>

<progress
	aria-label={label}
	{value}
	{max}
	class="block h-1.5 w-full appearance-none overflow-hidden rounded-control border-none bg-border [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-all"
></progress>
