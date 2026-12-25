<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		name: string;
		/** Address of the logo. It is decorative, because the name is beside it. */
		logo: string;
		homeHref: string;
		/** Preferences such as theme and language. */
		controls: Snippet;
	}

	let { name, logo, homeHref, controls }: Props = $props();
</script>

<div>
	<div
		class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6"
	>
		<a
			href={homeHref}
			class="inline-flex min-h-11 items-center gap-2.5 font-mono text-lg font-semibold tracking-tight"
		>
			<img src={logo} alt="" width="32" height="32" />
			{name}
		</a>
		<div class="flex flex-wrap items-center gap-x-4">{@render controls()}</div>
	</div>
	<div class="scale-marks" aria-hidden="true"></div>
</div>
